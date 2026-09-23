<?php

namespace App\Services;

use App\Models\TrustedSource;

class OfficialSourceVerifier
{
    /**
     * Verify whether an opportunity exists on an official organization website.
     *
     * @return array{status:string, official_url:?string, reason:string}
     */
    public function verify(?string $organization, ?string $sourceUrl, ?string $officialUrl): array
    {
        $sourceDomain = $sourceUrl ? $this->domainOf($sourceUrl) : null;
        $officialDomain = $officialUrl ? $this->domainOf($officialUrl) : null;

        // 1. Candidate came from a trusted source domain.
        $sourceTrusted = $sourceDomain ? TrustedSource::isDomainTrusted($sourceUrl) : null;
        if ($sourceTrusted) {
            return [
                'status' => 'verified',
                'official_url' => $officialUrl ?? $sourceUrl,
                'reason' => 'Candidate URL belongs to trusted source "' . $sourceTrusted->name . '" (' . $sourceDomain . ').',
            ];
        }

        // 2. Official URL exists and shares a domain with a trusted source.
        if ($officialDomain) {
            $officialTrusted = TrustedSource::isDomainTrusted($officialUrl);
            if ($officialTrusted) {
                return [
                    'status' => 'verified',
                    'official_url' => $officialUrl,
                    'reason' => 'Official URL is hosted by trusted source "' . $officialTrusted->name . '" (' . $officialDomain . ').',
                ];
            }
        }

        // 3. Organization is recognized and the source page is on the organization's own domain.
        if ($organization && $sourceDomain) {
            $orgSlug = $this->slugify($organization);
            $domainWords = str_replace(['www.', '.co', '.com', '.org', '.net', '.edu', '.int', '.gov', '.io'], '', strtolower($sourceDomain));
            $domainWords = trim($domainWords, '.');

            if ($orgSlug !== '' && (str_contains($domainWords, $orgSlug) || str_contains($orgSlug, $domainWords))) {
                return [
                    'status' => 'trusted',
                    'official_url' => $sourceUrl,
                    'reason' => 'Organization "' . $organization . '" matches source domain ' . $sourceDomain . '.',
                ];
            }
        }

        // 4. Organization explicitly claims a domain in the opportunity content.
        if ($organization && $officialDomain && $officialUrl) {
            $officialSlug = $this->slugify($organization);
            $officialWords = str_replace(['www.', '.co', '.com', '.org', '.net', '.edu', '.int', '.gov', '.io'], '', strtolower($officialDomain));
            if ($officialSlug !== '' && (str_contains($officialWords, $officialSlug) || str_contains($officialSlug, $officialWords))) {
                return [
                    'status' => 'trusted',
                    'official_url' => $officialUrl,
                    'reason' => 'Official URL domain ' . $officialDomain . ' matches the organization name.',
                ];
            }
        }

        // 5. Organization recognized as trusted but page is on a third-party site.
        $knownOrg = $this->isKnownOrganization($organization);
        if ($knownOrg) {
            return [
                'status' => 'needs_verification',
                'official_url' => $officialUrl,
                'reason' => 'Recognized organization "' . $knownOrg . '" but the candidate came from third-party domain ' . ($sourceDomain ?? 'unknown') . '; official confirmation recommended.',
            ];
        }

        // 6. Candidate from an ATS / job platform domain or standard web domain.
        if ($sourceDomain) {
            $knownJobBoards = [
                'greenhouse.io', 'lever.co', 'workable.com', 'weworkremotely.com',
                'remote.co', 'remoteok.com', 'wellfound.com', 'builtin.com', 'builtinnyc.com',
            ];
            foreach ($knownJobBoards as $jb) {
                if (str_contains($sourceDomain, $jb)) {
                    return [
                        'status' => 'trusted',
                        'official_url' => $sourceUrl,
                        'reason' => 'Source domain ' . $sourceDomain . ' is a recognized job platform.',
                    ];
                }
            }

            return [
                'status' => 'needs_verification',
                'official_url' => $officialUrl,
                'reason' => 'Candidate from domain ' . $sourceDomain . '; pending verification.',
            ];
        }

        return [
            'status' => 'needs_verification',
            'official_url' => $officialUrl,
            'reason' => 'Insufficient information to verify the official source.',
        ];
    }

    protected function domainOf(?string $url): ?string
    {
        if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
            return null;
        }
        return strtolower((string) parse_url($url, PHP_URL_HOST));
    }

    protected function slugify(?string $value): string
    {
        if (!$value) {
            return '';
        }
        $value = strtolower(trim($value));
        $value = str_replace(['the ', 'university of ', 'universities of ', 'ltd', 'inc', 'gmbh', 'foundation', 'organization', 'group'], '', $value);
        $value = preg_replace('/[^a-z0-9]/', '', $value);
        return $value;
    }

    protected function isKnownOrganization(?string $organization): ?string
    {
        if (!$organization) {
            return null;
        }

        $known = [
            'United Nations', 'UNDP', 'UNESCO', 'World Health Organization', 'World Bank',
            'DAAD', 'Erasmus', 'Fulbright', 'Chevening', 'Commonwealth', 'Rotary',
            'Mastercard Foundation', 'Ford Foundation', 'Rhodes', 'African Union', 'IGAD',
            'USAID', 'GIZ', 'Oxfam', 'Red Cross', 'Save the Children', 'World Vision',
            'Google', 'Microsoft', 'Amazon', 'IBM',
        ];

        $orgLow = strtolower($organization);
        foreach ($known as $name) {
            if (str_contains($orgLow, strtolower($name))) {
                return $name;
            }
        }

        return null;
    }
}
