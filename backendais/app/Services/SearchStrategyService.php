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

        $category = $filters['category'] ?? null;
        $categoryLower = strtolower((string) $category);
        $keywords = trim($filters['keywords'] ?? '');

        $isScholarship = ($categoryLower === 'scholarship') ||
            (bool) preg_match('/\b(scholarship|scholarships|fellowship|grant)\b/i', $keywords);
        $isJob = ($categoryLower === 'job') ||
            (bool) preg_match('/\b(job|jobs|hiring|career|careers|developer|engineer|fullstack|frontend|backend)\b/i', $keywords);

        if ($hasKeywords) {
            if ($isScholarship) {
                // For scholarship searches: prioritize targeted global queries and trusted scholarship sources.
                // Do NOT query job boards (weworkremotely, remote.co) for scholarships!
                $strategies = [
                    'global' => $this->globalQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null, $filters['keywords'] ?? ''),
                    'trusted_source' => $this->trustedSourceQueries($filters['category'] ?? null, $filters['keywords'] ?? '', $filters['degree'] ?? null),
                    'field' => $this->fieldQueries($filters['category'] ?? null, $filters['degree'] ?? null),
                    'africa' => $this->africaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                    'ethiopia' => $this->ethiopiaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                ];
            } elseif ($isJob) {
                $strategies = [
                    'job_board' => $this->jobBoardQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['keywords'] ?? ''),
                    'global' => $this->globalQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null, $filters['keywords'] ?? ''),
                    'trusted_source' => $this->trustedSourceQueries($filters['category'] ?? null, $filters['keywords'] ?? ''),
                    'ethiopia' => $this->ethiopiaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                    'field' => $this->fieldQueries($filters['category'] ?? null, $filters['degree'] ?? null),
                ];
            } else {
                $strategies = [
                    'global' => $this->globalQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null, $filters['keywords'] ?? ''),
                    'trusted_source' => $this->trustedSourceQueries($filters['category'] ?? null, $filters['keywords'] ?? ''),
                    'job_board' => $this->jobBoardQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['keywords'] ?? ''),
                    'africa' => $this->africaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                    'ethiopia' => $this->ethiopiaQueries($filters['category'] ?? null, $filters['degree'] ?? null, $filters['study_field'] ?? null),
                    'field' => $this->fieldQueries($filters['category'] ?? null, $filters['degree'] ?? null),
                ];
            }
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
            $categoryLower = strtolower((string) $category);
            $isScholarship = ($categoryLower === 'scholarship') ||
                (bool) preg_match('/\b(scholarship|scholarships|fellowship|grant)\b/i', $keywords);
            $isJob = ($categoryLower === 'job') ||
                (bool) preg_match('/\b(job|jobs|hiring|career|careers)\b/i', $keywords);

            if ($isScholarship) {
                $out[] = $this->q("$keywords $y", 'global', $category);
                $out[] = $this->q($keywords, 'global', $category);
                $out[] = $this->q("$keywords international students $y", 'global', $category);
            } elseif ($isJob) {
                $out[] = $this->q("$keywords jobs hiring $y", 'global', $category);
                $out[] = $this->q("$keywords careers $y", 'global', $category);
            } else {
                $out[] = $this->q("$keywords $y", 'global', $category);
                $out[] = $this->q($keywords, 'global', $category);
            }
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
            'fully funded scholarships Africa $y',
            'African development scholarships $y',
            'African Union scholarships $y',
            'African leadership fellowships $y',
            'African youth opportunities $y',
            'African women scholarships $y',
            'East Africa scholarships $y',
            'West Africa scholarships $y',
            'Southern Africa scholarships $y',
            'North Africa scholarships $y',
            'Central Africa scholarships $y',
            'African graduate jobs $y',
            'African remote jobs $y',
            'African startup jobs $y',
            'African NGO jobs $y',
            'African government jobs $y',
            'African internships paid $y',
            'African research fellowships $y',
            'African exchange programs $y',
            'African study abroad $y',
            'African training programs $y',
            'African hackathons $y',
            'African business competitions $y',
            'African innovation challenges $y',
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

        $categoryLower = strtolower((string) $category);
        $templates = match ($categoryLower) {
            'internship' => [
                'internships for Ethiopian students $y',
                'paid internships for Ethiopian students $y',
                'internships in Ethiopia $y',
                'internships in Addis Ababa $y',
                'Ethiopian graduate internships $y',
                'Ethiopian remote internships $y',
                'summer internships Ethiopia $y',
                'Ethiopian NGO internships $y',
                'Ethiopian government internships $y',
                'Ethiopian university internships $y',
                'Ethiopian startup internships $y',
                'Ethiopian corporate internships $y',
                'Ethiopian research internships $y',
                'internships Hawassa $y',
                'internships Jimma $y',
                'internships Bahir Dar $y',
                'internships Mekelle $y',
                'internships Dire Dawa $y',
            ],
            'scholarship' => [
                'scholarships for Ethiopian students $y',
                'fully funded scholarships for Ethiopian students $y',
                'Ethiopian students international scholarships $y',
                'scholarships for Ethiopian students {field} $y',
                'Ethiopian government scholarships $y',
                'Ethiopian university scholarships $y',
                'Ethiopian study abroad scholarships $y',
                'Ethiopian masters scholarships $y',
                'Ethiopian PhD scholarships $y',
                'Ethiopian undergraduate scholarships $y',
                'Ethiopian women scholarships $y',
                'Ethiopian development scholarships $y',
                'Ethiopian research grants $y',
                'Ethiopian fellowship programs $y',
                'Ethiopian exchange programs $y',
                'Ethiopian merit scholarships $y',
                'Ethiopian need-based scholarships $y',
            ],
            'job' => [
                'jobs for Ethiopian graduates $y',
                'Ethiopian professionals remote jobs $y',
                'remote jobs for Ethiopians $y',
                'jobs for Ethiopian graduates {field} $y',
                'Ethiopian graduate jobs $y',
                'Ethiopian entry level jobs $y',
                'Ethiopian government jobs $y',
                'Ethiopian NGO jobs $y',
                'Ethiopian private sector jobs $y',
                'Ethiopian startup jobs $y',
                'Ethiopian tech jobs $y',
                'Ethiopian IT jobs $y',
                'Ethiopian finance jobs $y',
                'Ethiopian engineering jobs $y',
                'Ethiopian healthcare jobs $y',
                'Ethiopian education jobs $y',
                'jobs in Addis Ababa $y',
                'jobs in Hawassa $y',
                'jobs in Jimma $y',
                'jobs in Bahir Dar $y',
                'jobs in Mekelle $y',
                'jobs in Dire Dawa $y',
                'Ethiopian work from home jobs $y',
                'Ethiopian freelance jobs $y',
                'Ethiopian contract jobs $y',
            ],
            default => [
                'scholarships for Ethiopian students $y',
                'internships for Ethiopian students $y',
                'jobs for Ethiopian graduates $y',
                'remote jobs for Ethiopians $y',
                'Ethiopian training programs $y',
                'Ethiopian workshops $y',
                'Ethiopian conferences $y',
                'Ethiopian seminars $y',
                'Ethiopian hackathons $y',
                'Ethiopian competitions $y',
                'Ethiopian fellowships $y',
                'Ethiopian grants $y',
                'Ethiopian awards $y',
                'Ethiopian prizes $y',
                'Ethiopian opportunities $y',
            ],
        };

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
                $typeLabel = match ($type) {
                    'scholarship' => 'scholarships',
                    'internship' => 'internships',
                    'training' => 'training programs',
                    'competition' => 'competitions',
                    default => 'jobs',
                };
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
    public function trustedSourceQueries(?string $category, string $keywords = '', ?string $degree = null): array
    {
        $out = [];

        $sourcesQuery = TrustedSource::active()->withTrustScore(70);
        $categoryLower = strtolower((string) $category);
        $isScholarship = ($categoryLower === 'scholarship') ||
            (bool) preg_match('/\b(scholarship|scholarships|fellowship|grant)\b/i', $keywords);

        // If searching scholarships, prioritize scholarship-granting trusted sources
        if ($isScholarship) {
            $sourcesQuery->where(function ($q) {
                $q->whereIn('domain', [
                    'daad.de', 'erasmusplus.eu', 'chevening.org', 'fulbright.org',
                    'commonwealthscholarships.org', 'rhodeshouse.ox.ac.uk', 'ox.ac.uk',
                    'mastercardfdn.org', 'fordfoundation.org', 'unesco.org'
                ])->orWhere('source_type', 'scholarship_org');
            });
        }

        $sources = $sourcesQuery->get();

        foreach ($sources as $source) {
            $parts = ['site:' . $source->domain];

            if ($source->url_pattern) {
                $parts[] = $source->url_pattern;
            }

            if ($isScholarship) {
                $parts[] = 'scholarship';
                if ($degree) {
                    $parts[] = strtolower($degree);
                } elseif (preg_match('/\b(master|masters|msc)\b/i', $keywords)) {
                    $parts[] = 'master';
                } elseif (preg_match('/\bphd\b/i', $keywords)) {
                    $parts[] = 'phd';
                }
            } else {
                $categoryPattern = $this->categoryPattern($category);
                if ($categoryPattern) {
                    $parts[] = $categoryPattern;
                }

                if ($keywords !== '') {
                    $parts[] = $keywords;
                }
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
        return ['scholarship', 'internship', 'job', 'training', 'competition'];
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
                'merit based scholarships {field} $y',
                'need based scholarships international $y',
                'government scholarships {level} $y',
                'university scholarships international students $y',
                'research grants {field} $y',
                'fellowship programs {field} $y',
                'postgraduate scholarships $y',
                'undergraduate scholarships $y',
                'phd scholarships {field} $y',
                'masters scholarships {field} $y',
                'study abroad scholarships $y',
                'exchange program scholarships $y',
                'summer school scholarships $y',
                'conference grants $y',
                'travel grants students $y',
            ],
            'internship' => [
                'international internships $y',
                'paid internships international students $y',
                '{field} internships international students $y',
                'graduate internships international $y',
                'summer internships {field} $y',
                'remote internships {field} $y',
                'research internships {field} $y',
                'corporate internships $y',
                'startup internships $y',
                'nonprofit internships $y',
                'government internships $y',
                'university internships $y',
                'unpaid internships {field} $y',
                'internship abroad programs $y',
                'graduate trainee programs $y',
                'co-op programs {field} $y',
                'placement year internships $y',
                'virtual internships $y',
                'part-time internships $y',
                'full-time internships $y',
            ],
            'training' => [
                'international training programs $y',
                'free certification training courses $y',
                '{field} training bootcamp $y',
                'professional training fellowship $y',
                'online courses certification $y',
                'professional development workshops $y',
                'skill development programs $y',
                'technical training {field} $y',
                'leadership training programs $y',
                'management training courses $y',
                'certification prep courses $y',
                'language training programs $y',
                'digital skills training $y',
                'coding bootcamps $y',
                'data science bootcamps $y',
                'web development training $y',
                'project management training $y',
                'agile scrum training $y',
                ' entrepreneurship training $y',
                'business skills training $y',
            ],
            'competition' => [
                'international student competitions $y',
                'global hackathons challenges $y',
                '{field} student competition awards $y',
                'innovation challenge prize $y',
                'coding competitions $y',
                'research paper competitions $y',
                'business plan competitions $y',
                'startup pitch competitions $y',
                'design competitions $y',
                'essay writing competitions $y',
                'debate competitions $y',
                'math olympiad $y',
                'science fair competitions $y',
                'robotics competitions $y',
                'hackathon prizes $y',
                'case study competitions $y',
                'student innovation awards $y',
                'academic competitions $y',
                'talent competitions $y',
                'art competitions $y',
                'photography competitions $y',
            ],
            default => [
                'remote jobs international applicants $y',
                'international graduate jobs $y',
                'jobs for international applicants $y',
                '{field} jobs international $y',
                'entry level jobs international $y',
                'remote work opportunities $y',
                'work from home jobs $y',
                'digital nomad jobs $y',
                'freelance opportunities $y',
                'contract jobs remote $y',
                'part-time jobs remote $y',
                'full-time remote jobs $y',
                'startup jobs international $y',
                'tech jobs remote $y',
                'software developer jobs $y',
                'data analyst jobs $y',
                'project manager jobs $y',
                'consulting jobs international $y',
                'graduate trainee jobs $y',
                'executive positions international $y',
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
            'training' => 'training program course bootcamp workshop',
            'competition' => 'competition contest hackathon challenge award',
            default => 'scholarship internship job training competition opportunity',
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
