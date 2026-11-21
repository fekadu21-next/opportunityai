<?php

namespace App\Services;

class TrustScoreService
{
    /**
     * Calculate a trust score (0-100) based on collected evidence.
     *
     * @return array{trust_score:int, verification_status:string, verification_reasons:array<int,string>}
     */
    public function score(array $evidence): array
    {
        $score = 50;
        $reasons = [];
        // Positive signals
        if (!empty($evidence['official_source_verified'])) {
            $score += 20;
            $reasons[] = 'Official source verified';
        }
        if (!empty($evidence['trusted_source'])) {
            $score += 15;
            $reasons[] = 'Trusted organization source';
        }
        if (!empty($evidence['official_opportunity_page'])) {
            $score += 10;
            $reasons[] = 'Official opportunity page';
        }
        if (!empty($evidence['application_url_verified'])) {
            $score += 15;
            $reasons[] = 'Working application URL';
        }
        if (!empty($evidence['credible_application_domain'])) {
            $score += 10;
            $reasons[] = 'Credible application domain';
        }
        if (!empty($evidence['deadline_found']) || !empty($evidence['rolling_deadline'])) {
            $score += 10;
            $reasons[] = !empty($evidence['rolling_deadline']) ? 'Active rolling deadline' : 'Deadline found';
        }
        if (!empty($evidence['eligibility_found'])) {
            $score += 5;
            $reasons[] = 'Eligibility information found';
        }
        if (!empty($evidence['field_found'])) {
            $score += 3;
            $reasons[] = 'Detailed opportunity metadata found';
        }

        // Negative signals
        if (!empty($evidence['suspicious_domain'])) {
            $score -= 25;
            $reasons[] = 'Suspicious domain';
        }
        if (!empty($evidence['suspicious_payment'])) {
            $score -= 30;
            $reasons[] = 'Suspicious payment/fee request';
        }
        if (!empty($evidence['inconsistent_organization'])) {
            $score -= 15;
            $reasons[] = 'Inconsistent organization information';
        }
        if (!empty($evidence['broken_application_link'])) {
            $score -= 15;
            $reasons[] = 'Broken application link';
        }
        if (!empty($evidence['suspicious_contact'])) {
            $score -= 10;
            $reasons[] = 'Suspicious contact information';
        }
        if (!empty($evidence['user_reports'])) {
            $score -= 25;
            $reasons[] = 'User reports or complaints';
        }
        if (!empty($evidence['conflicting_information'])) {
            $score -= 15;
            $reasons[] = 'Conflicting information found';
        }
        if (!empty($evidence['external_application_domain'])) {
            $score -= 5;
            $reasons[] = 'Application hosted on external domain';
        }

        $score = max(0, min(100, $score));

        $status = match (true) {
            $score >= 80 => 'verified',
            $score >= 60 => 'trusted',
            $score >= config('opportunity.min_trust_score', 40) => 'needs_verification',
            default => 'suspicious',
        };

        // Hard cap: scam-risk signals must never be presented as fully trusted.
        // Payment/fee requests, user reports, or conflicting information cap the
        // status at "needs_verification" regardless of other evidence.
        if (
            !empty($evidence['suspicious_payment'])
            || !empty($evidence['user_reports'])
            || !empty($evidence['conflicting_information'])
        ) {
            if (in_array($status, ['verified', 'trusted'], true)) {
                $status = 'needs_verification';
            }
        }

        return [
            'trust_score' => $score,
            'verification_status' => $status,
            'verification_reasons' => array_values(array_unique($reasons)),
        ];
    }
}
