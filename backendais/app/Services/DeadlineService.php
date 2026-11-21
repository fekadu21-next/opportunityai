<?php

namespace App\Services;

use Carbon\Carbon;

class DeadlineService
{
    /**
     * Validate a deadline and produce a deadline_status.
     *
     * @param  string|null  $deadline  The closing date reported by the extractor.
     * @param  string|null  $deadlineRaw  The original deadline text from the page.
     * @param  string|null  $publishedAt  Publication date reported by the extractor.
     * @param  string|null  $category  The opportunity category (e.g. 'Job', 'Scholarship', 'Internship').
     * @return array{deadline: ?string, deadline_raw: ?string, status: string, reason: string}
     */
    public function validate(?string $deadline, ?string $deadlineRaw = null, ?string $publishedAt = null, ?string $category = null): array
    {
        // Store the raw deadline text for re-parsing later
        $deadlineRaw = $deadlineRaw ?? $deadline;

        // Check if raw text indicates an ongoing or rolling deadline
        if ($deadlineRaw && preg_match('/\b(rolling|ongoing|open until filled|year-round|continuous|asap)\b/i', $deadlineRaw)) {
            return [
                'deadline' => null,
                'deadline_raw' => $deadlineRaw,
                'status' => 'active',
                'reason' => 'Rolling deadline (open until filled)',
            ];
        }

        if (!$deadline || !strtotime($deadline)) {
            // For Job postings, missing closing date is standard: jobs are rolling / open until filled
            $isJob = $category && strtolower($category) === 'job';
            if ($isJob) {
                return [
                    'deadline' => null,
                    'deadline_raw' => $deadlineRaw ?: 'Rolling',
                    'status' => 'active',
                    'reason' => 'Rolling deadline (open until filled)',
                ];
            }

            return [
                'deadline' => null,
                'deadline_raw' => $deadlineRaw,
                'status' => 'unavailable',
                'reason' => 'No deadline provided on the page.',
            ];
        }

        $date = Carbon::parse($deadline)->startOfDay();
        $today = now()->startOfDay();

        // The extractor falls back to "today" (the crawl date) whenever the page
        // states no closing date. Persisting that as a real deadline makes the
        // row expire 24h later and silently drop it out of every listing.
        // Treat crawl-date deadlines as rolling instead of dropping the date permanently.
        if ($date->equalTo($today)) {
            return [
                'deadline' => null,
                'deadline_raw' => $deadlineRaw ?: 'Rolling',
                'status' => 'active',
                'reason' => 'Reported deadline matches crawl date, position is open on a rolling basis.',
            ];
        }

        // Same idea for a deadline that just repeats the publication date.
        if ($publishedAt && strtotime($publishedAt)) {
            $published = Carbon::parse($publishedAt)->startOfDay();
            if ($date->equalTo($published)) {
                return [
                    'deadline' => null,
                    'deadline_raw' => $deadlineRaw ?: 'Rolling',
                    'status' => 'active',
                    'reason' => 'Reported deadline matches publication date, position is open on a rolling basis.',
                ];
            }
        }

        if ($date->lt($today)) {
            return [
                'deadline' => $date->toDateString(),
                'deadline_raw' => $deadlineRaw,
                'status' => 'expired',
                'reason' => 'Deadline (' . $date->toDateString() . ') is in the past.',
            ];
        }

        if ($date->diffInYears($today) >= 5) {
            return [
                'deadline' => $date->toDateString(),
                'deadline_raw' => $deadlineRaw,
                'status' => 'suspicious',
                'reason' => 'Deadline (' . $date->toDateString() . ') is implausibly far in the future.',
            ];
        }

        return [
            'deadline' => $date->toDateString(),
            'deadline_raw' => $deadlineRaw,
            'status' => 'active',
            'reason' => 'Deadline (' . $date->toDateString() . ') is in the future.',
        ];
    }

    /**
     * Revalidate an existing opportunity's deadline in place.
     * If content is provided, attempts to re-extract deadline from live page content.
     * If deadline_raw exists, attempt to re-parse it with improved logic.
     */
    public function revalidate(\App\Models\Opportunity $opportunity, ?string $content = null): array
    {
        $extractionService = app(\App\Services\OpportunityExtractionService::class);
        $publishedAt = $opportunity->published_at ? $opportunity->published_at->toDateString() : null;
        $categoryName = $opportunity->category ? $opportunity->category->name : ($opportunity->opportunity_type ?? null);

        // 1. If page content is supplied (from MonitorOpportunities), attempt live re-extraction
        if ($content && (!$opportunity->deadline || !$opportunity->deadline_raw)) {
            $extracted = $extractionService->extractDeadlinesFromContent($content);
            if ($extracted['deadline'] !== null) {
                $result = $this->validate($extracted['deadline'], $extracted['deadline_raw'], $publishedAt, $categoryName);
            } elseif ($extracted['deadline_raw'] !== null) {
                $result = $this->validate(null, $extracted['deadline_raw'], $publishedAt, $categoryName);
            } else {
                $result = $this->validate($opportunity->deadline ? $opportunity->deadline->toDateString() : null, $opportunity->deadline_raw, $publishedAt, $categoryName);
            }
        }
        // 2. If we have a raw deadline that was previously rejected or unparsed
        elseif ($opportunity->deadline_raw && !$opportunity->deadline) {
            $reparsed = $extractionService->parseFlexibleDate($opportunity->deadline_raw);

            if ($reparsed !== null) {
                // Successfully re-parsed - validate the new date
                $result = $this->validate($reparsed, $opportunity->deadline_raw, $publishedAt, $categoryName);
            } else {
                $result = $this->validate(null, $opportunity->deadline_raw, $publishedAt, $categoryName);
            }
        } else {
            // Normal revalidation of existing deadline
            $deadline = $opportunity->deadline ? $opportunity->deadline->toDateString() : null;
            $result = $this->validate($deadline, $opportunity->deadline_raw, $publishedAt, $categoryName);
        }

        $opportunity->update([
            'deadline' => $result['deadline'],
            'deadline_raw' => $result['deadline_raw'],
            'deadline_status' => $result['status'],
            'deadline_status_reason' => $result['reason'],
            'last_checked_at' => now(),
        ]);

        if ($result['status'] === 'expired') {
            $opportunity->update(['status' => 'expired']);
        }

        return $result;
    }
}
