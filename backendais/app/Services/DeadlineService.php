<?php

namespace App\Services;

use Carbon\Carbon;

class DeadlineService
{
    /**
     * Validate a deadline and produce a deadline_status.
     *
     * @return array{deadline: ?string, status: string, reason: string}
     */
    public function validate(?string $deadline): array
    {
        if (!$deadline || !strtotime($deadline)) {
            return [
                'deadline' => null,
                'status' => 'unavailable',
                'reason' => 'No deadline provided on the page.',
            ];
        }

        $date = Carbon::parse($deadline)->startOfDay();
        $today = now()->startOfDay();

        if ($date->lt($today)) {
            return [
                'deadline' => $date->toDateString(),
                'status' => 'expired',
                'reason' => 'Deadline (' . $date->toDateString() . ') is in the past.',
            ];
        }

        if ($date->diffInYears($today) >= 5) {
            return [
                'deadline' => $date->toDateString(),
                'status' => 'suspicious',
                'reason' => 'Deadline (' . $date->toDateString() . ') is implausibly far in the future.',
            ];
        }

        return [
            'deadline' => $date->toDateString(),
            'status' => 'active',
            'reason' => 'Deadline (' . $date->toDateString() . ') is in the future.',
        ];
    }

    /**
     * Revalidate an existing opportunity's deadline in place.
     */
    public function revalidate(\App\Models\Opportunity $opportunity): array
    {
        $result = $this->validate($opportunity->deadline ? $opportunity->deadline->toDateString() : null);

        $opportunity->update([
            'deadline' => $result['deadline'],
            'deadline_status' => $result['status'],
            'last_checked_at' => now(),
        ]);

        if ($result['status'] === 'expired') {
            $opportunity->update(['status' => 'expired']);
        }

        return $result;
    }
}
