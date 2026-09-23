<?php

namespace App\Services;

use App\Models\Opportunity;
use App\Models\TrustedSource;

class SearchStrategyService
{
    /**
     * Default fields to seed field-specific queries even before the DB has data.
     */
    protected array $fallbackFields = [
        'Computer Science',
        'Engineering',
        'Medicine',
        'Agriculture',
        'Business',
        'Law',
        'Education',
        'Data Science',
        'Public Health',
        'Economics',
    ];

    protected array $fallbackLevels = ['Bachelor', 'Master', 'PhD'];

    public function year(): int
    {
        return (int) config('opportunity.discovery_year', (new \DateTimeImmutable())->modify('+1 year')->format('Y'));
    }

    /**
     * Generate a balanced set of search queries across strategies.
     *
     * Trusted-source queries are the strongest signal and are prioritized in the
     * budget, but every strategy gets a guaranteed share so no discovery channel
     * starves (previously trusted-source/field/ethiopia queries were sliced out
     * entirely once global+africa filled the quota).
     *
     * @param array $filters optional ['category', 'degree', 'study_field', 'country_scope', 'keywords']
     * @return array<int, array{query:string, strategy:string, category:?string, source_id:?int, source_name:?string, field:?string, level:?string}>
     */
    public function generateSet(array $filters = [], ?int $maxQueries = null): array
    {
        $maxQueries = $maxQueries ?? (int) config('opportunity.max_queries_per_run', 20);
        $hasKeywords = !empty(trim($filters['keywords'] ?? ''));

        // If user provided specific search keywords, prioritize job_board strategy first
        // so candidate URLs from real job boards are fetched within the query budget.
        if ($hasKeywords) {
            $strategies = [
                'job_board' => $this->jobBoardQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['keywords'] ?? ''),
                'global' => $this->globalQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null, $filters['keywords'] ?? ''),
                'trusted_source' => $this->trustedSourceQueries($filters['category'] ?? null, $filters['keywords'] ?? ''),
                'africa' => $this->africaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                'ethiopia' => $this->ethiopiaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                'field' => $this->fieldQueries($filters['category'] ?? null, $filters['degree'] ?? null),
            ];
        } else {
            $strategies = [
                'trusted_source' => $this->trustedSourceQueries($filters['category'] ?? null, $filters['keywords'] ?? ''),
                'global' => $this->globalQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null, $filters['keywords'] ?? ''),
                'job_board' => $this->jobBoardQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['keywords'] ?? ''),
                'africa' => $this->africaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                'ethiopia' => $this->ethiopiaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                'field' => $this->fieldQueries($filters['category'] ?? null, $filters['degree'] ?? null),
            ];
        }

        $budgets = $this->allocateBudgets($strategies, $maxQueries);

        $queries = [];
        foreach ($strategies as $key => $entries) {
            $queries = array_merge($queries, array_slice($entries, 0, $budgets[$key] ?? 0));
        }

        return $this->deduplicate($queries);
    }

    /**
     * Distribute the query budget across strategies by configured weight, in
     * priority order. Any budget a strategy cannot fill (e.g. few trusted
     * sources) is handed to the next strategy in priority order.
     *
     * @param array<string, array> $strategies
     * @return array<string, int>
     */
    protected function allocateBudgets(array $strategies, int $max): array
    {
        $order = array_keys($strategies);
        $weights = (array) config('opportunity.strategy_budgets', [
            'trusted_source' => 25,
            'global' => 25,
            'job_board' => 20,
            'africa' => 12,
            'ethiopia' => 9,
            'field' => 9,
        ]);

        $weightSum = max(1, array_sum(array_map(fn ($key) => (int) ($weights[$key] ?? 0), $order)));
        $budgets = [];
        foreach ($order as $key) {
            $budgets[$key] = (int) floor($max * ((int) ($weights[$key] ?? 0)) / $weightSum);
        }

        // Round up in priority order until the full budget is spent.
        $used = array_sum($budgets);
        foreach ($order as $key) {
            if ($used >= $max) {
                break;
            }
            $available = count($strategies[$key]);
            $canAdd = max(0, min($available - ($budgets[$key] ?? 0), $max - $used));
            $budgets[$key] = ($budgets[$key] ?? 0) + $canAdd;
            $used += $canAdd;
        }

        // Hand unused budget from strategies that ran out of queries to the next in line.
        foreach ($order as $key) {
            $actual = min($budgets[$key] ?? 0, count($strategies[$key]));
            $shortfall = ($budgets[$key] ?? 0) - $actual;
            $budgets[$key] = $actual;
            if ($shortfall <= 0) {
                continue;
            }
            foreach ($order as $other) {
                if ($other === $key || !isset($strategies[$other])) {
                    continue;
                }
                $canTake = min($shortfall, max(0, count($strategies[$other]) - ($budgets[$other] ?? 0)));
                if ($canTake <= 0) {
                    continue;
                }
                $budgets[$other] = ($budgets[$other] ?? 0) + $canTake;
                $shortfall -= $canTake;
                if ($shortfall <= 0) {
                    break;
                }
            }
        }

        return $budgets;
    }

    /**
     * Global queries that never mention Ethiopia/Africa. These discover
     * opportunities that are open to international students but may never say "Ethiopia".
     *
     * @return array<int, array{query:string, strategy:string, category:?string, source_id:null, source_name:null}>
     */
    public function globalQueries(?string $category, ?string $degree, ?string $field, string $keywords = ''): array
    {
        $y = $this->year();
        $out = [];
        $ctx = $this->contextTokens($category, $degree, $field);

        if ($keywords !== '') {
            $out[] = $this->q("$keywords jobs hiring $y", 'global', $category);
            $out[] = $this->q("$keywords careers $y", 'global', $category);
        }

        foreach ($this->types($category) as $type) {
            foreach ($this->globalTemplates($type, $y) as $template) {
                $query = $this->fillTemplate($template, $ctx, $y);
                if ($query) {
                    $out[] = $this->q($query, 'global', $category);
                }
            }
        }

        return $out;
    }

    /**
     * Job-board queries target real, scrapable job boards that host individual
     * postings (unlike institutional career landing pages which block crawlers
     * or are index pages). These yield genuine active listings the extraction
     * pipeline can read and save.
     */
    public function jobBoardQueries(?string $category, ?string $degree, string $keywords = ''): array
    {
        $y = $this->year();
        $out = [];

        $boards = array_map('trim', (array) config('opportunity.job_boards', [
            'weworkremotely.com', 'remote.co', 'jobs.lever.co', 'boards.greenhouse.io',
            'apply.workable.com', 'remoteok.com', 'wellfound.com',
        ]));

        $kw = trim($keywords) !== '' ? trim($keywords) : null;

        foreach ($boards as $domain) {
            if ($domain === '') {
                continue;
            }
            if ($kw) {
                $parts = ["site:$domain", $kw];
                $out[] = $this->q(implode(' ', $parts), 'job_board', $category);
            }

            // A plain board query still surfaces the latest individual posts even
            // when the user did not type a specific role.
            if (!$kw) {
                $out[] = $this->q("site:$domain remote jobs $y", 'job_board', $category);
            }
        }

        return $out;
    }

    /**
     * Africa-focused queries.
     */
    public function africaQueries(?string $category, ?string $degree, ?string $field): array
    {
        $y = $this->year();
        $out = [];
        $ctx = $this->contextTokens($category, $degree, $field);

        $templates = [
            'scholarships for African students $y',
            'internships for African students $y',
            'jobs for African professionals $y',
            'scholarships for African students {field} $y',
            'internships for African students {field} $y',
            'jobs for African professionals {field} $y',
        ];

        foreach ($templates as $template) {
            $query = $this->fillTemplate($template, $ctx, $y);
            if ($query) {
                $out[] = $this->q($query, 'africa', $category);
            }
        }

        return $out;
    }
    public function ethiopiaQueries(?string $category, ?string $degree, ?string $field): array
    {
        $y = $this->year();
        $out = [];
        $ctx = $this->contextTokens($category, $degree, $field);

        $templates = [
            'scholarships for Ethiopian students $y',
            'fully funded scholarships for Ethiopian students $y',
            'Ethiopian students international scholarships $y',
            'internships for Ethiopian students $y',
            'paid internships for Ethiopian students $y',
            'jobs for Ethiopian graduates $y',
            'Ethiopian professionals remote jobs $y',
            'remote jobs for Ethiopians $y',
            'Ethiopia diaspora opportunities $y',
            'scholarships for Ethiopian students {field} $y',
            'jobs for Ethiopian graduates {field} $y',
        ];

        foreach ($templates as $template) {
            $query = $this->fillTemplate($template, $ctx, $y);
            if ($query) {
                $out[] = $this->q($query, 'ethiopia', $category);
            }
        }

        return $out;
    }

    /**
     * Dynamically generated field-specific queries. Fields come from the database
     * (study_field values already present), so nothing is hard-coded at scale.
     *
     * @return array<int, array{query:string, strategy:string, category:?string, source_id:null, source_name:null, field:string, level:string}>
     */
    public function fieldQueries(?string $category, ?string $degree): array
    {
        $y = $this->year();
        $out = [];

        $fields = $this->knownFields();
        $levels = $degree ? [$degree] : $this->fallbackLevels;

        foreach ($fields as $field) {
            foreach ($this->types($category) as $type) {
                $typeLabel = $type === 'scholarship' ? 'scholarships' : ($type === 'internship' ? 'internships' : 'jobs');
                foreach ($levels as $level) {
                    $out[] = $this->q(
                        "{$this->slugify($field)} {$typeLabel} international students $y",
                        'field',
                        $category,
                        ['field' => $field, 'level' => $level]
                    );
                }
            }
        }

        return $out;
    }

    /**
     * Trusted source queries: site:domain searches generated from trusted_sources table.
     *
     * @return array<int, array{query:string, strategy:string, category:?string, source_id:int, source_name:string, field:null, level:null}>
     */
    public function trustedSourceQueries(?string $category, string $keywords = ''): array
    {
        $out = [];

        $sources = TrustedSource::active()->withTrustScore(70)->get();

        foreach ($sources as $source) {
            $parts = ['site:' . $source->domain];

            if ($source->url_pattern) {
                $parts[] = $source->url_pattern;
            }

            $categoryPattern = $this->categoryPattern($category);
            if ($categoryPattern) {
                $parts[] = $categoryPattern;
            }

            if ($keywords !== '') {
                $parts[] = $keywords;
            }

            $out[] = $this->q(implode(' ', $parts), 'trusted_source', $category, [
                'source_id' => $source->id,
                'source_name' => $source->name,
            ]);
        }

        return $out;
    }

    /**
     * Targeted queries for a specific user-driven search.
     *
     * @return array<int, array{query:string, strategy:string, category:?string, source_id:null, source_name:null}>
     */
    public function generateTargetedQueries(string $keyword, string $category = null, string $field = null): array
    {
        return $this->generateSet([
            'keywords' => $keyword,
            'category' => $category,
            'study_field' => $field,
        ], 12);
    }

    /**
     * Legacy alias returning plain query strings.
     */
    public function generateDiscoveryQueries(): array
    {
        return array_map(fn ($entry) => $entry['query'], $this->generateSet());
    }

    protected function types(?string $category): array
    {
        if ($category) {
            return [strtolower($category)];
        }
        return ['scholarship', 'internship', 'job'];
    }

    protected function globalTemplates(string $type, int $y): array
    {
        return match ($type) {
            'scholarship' => [
                'fully funded {level} scholarships $y',
                'fully funded scholarships international students $y',
                'international student scholarships $y',
                'scholarships for international students $y',
                '{field} scholarships international students $y',
                'international scholarships {level} $y',
            ],
            'internship' => [
                'international internships $y',
                'paid internships international students $y',
                '{field} internships international students $y',
                'graduate internships international $y',
            ],
            default => [
                'remote jobs international applicants $y',
                'international graduate jobs $y',
                'jobs for international applicants $y',
                '{field} jobs international $y',
                'entry level jobs international $y',
            ],
        };
    }

    protected function contextTokens(?string $category, ?string $degree, ?string $field): array
    {
        return [
            'category' => $category ? strtolower($category) : null,
            'level' => $this->levelLabel($degree),
            'field' => $field ? $this->slugify($field) : null,
        ];
    }

    protected function levelLabel(?string $degree): ?string
    {
        if (!$degree) {
            return null;
        }
        return match (strtolower($degree)) {
            'bachelor' => "bachelor's",
            'master', 'masters' => "master's",
            'phd' => 'PhD',
            default => strtolower($degree),
        };
    }

    protected function fillTemplate(string $template, array $ctx, int $y): ?string
    {
        $query = str_replace('$y', (string) $y, $template);
        $query = str_replace('{field}', $ctx['field'] ?? 'all fields', $query);
        $query = str_replace('{level}', $ctx['level'] ?? '', $query);
        $query = preg_replace('/\s+/', ' ', trim($query));

        return $query !== '' ? $query : null;
    }

    protected function categoryPattern(?string $category): ?string
    {
        return match (strtolower((string) $category)) {
            'scholarship' => 'scholarship fellowship grant',
            'job' => 'job career employment vacancy',
            'internship' => 'internship trainee placement',
            default => 'scholarship internship job opportunity',
        };
    }

    protected function q(string $query, string $strategy, ?string $category, array $meta = []): array
    {
        return array_merge([
            'query' => $query,
            'strategy' => $strategy,
            'category' => $category,
            'source_id' => null,
            'source_name' => null,
            'field' => null,
            'level' => null,
        ], $meta);
    }

    protected function knownFields(): array
    {
        try {
            $fromDb = Opportunity::query()
                ->whereNotNull('study_field')
                ->where('study_field', '!=', '')
                ->distinct()
                ->orderBy('study_field')
                ->pluck('study_field')
                ->map(fn ($f) => (string) $f)
                ->filter(fn ($f) => strlen($f) <= 40)
                ->all();
        } catch (\Exception $e) {
            $fromDb = [];
        }

        return array_values(array_unique(array_merge(array_slice($fromDb, 0, 15), $this->fallbackFields)));
    }

    protected function slugify(string $value): string
    {
        return strtolower(trim(preg_replace('/[^A-Za-z0-9 ]+/', '', $value)));
    }

    protected function deduplicate(array $queries): array
    {
        $seen = [];
        $out = [];
        foreach ($queries as $entry) {
            $key = strtolower(trim($entry['query']));
            if ($key === '' || isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;
            $out[] = $entry;
        }
        return $out;
    }
}
