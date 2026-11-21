<?php

namespace App\Services;

class EligibilityService
{
  
    public function determine(array $extracted): array
    {
        $text = $this->collectEvidenceText($extracted);
        $low = strtolower($text);

        $reasoning = [];

        /*
        |--------------------------------------------------------------------------
        | 1. Explicitly says Ethiopia / Ethiopian
        |--------------------------------------------------------------------------
        |
        | Example:
        | "Applicants from Ethiopia are eligible."
        | "Ethiopian students may apply."
        |
        */

        if ($this->mentions($low, ['ethiopia', 'ethiopian'])) {
            return [
                'status' => 'eligible',
                'reasoning' => 'Eligibility explicitly mentions Ethiopia/Ethiopian applicants.',
            ];
        }
        /*
        |--------------------------------------------------------------------------
        | 2. Explicit negative statements about Ethiopia
        |--------------------------------------------------------------------------
        |
        | These should have very high priority.
        |
        | Example:
        | "Applicants from Ethiopia are not eligible."
        | "Ethiopian citizens may not apply."
        |
        */

        if ($this->mentions($low, [
            'ethiopia is not eligible',
            'ethiopia is ineligible',
            'ethiopian applicants are not eligible',
            'ethiopian citizens are not eligible',
            'ethiopian students are not eligible',
            'ethiopia is excluded',
            'ethiopian applicants are excluded',
            'ethiopian citizens are excluded',
            'not open to ethiopia',
            'not open to ethiopian',
        ])) {
            return [
                'status' => 'not_eligible',
                'reasoning' => 'The opportunity explicitly excludes Ethiopian applicants.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 3. Exclusive-country eligibility
        |--------------------------------------------------------------------------
        |
        | IMPORTANT:
        |
        | Finding "only citizens of" does NOT automatically mean Ethiopia
        | is excluded.
        |
        | Example:
        |
        | "Open only to citizens of Kenya, France, and Ethiopia."
        |
        | We must extract the restricted countries and check whether
        | Ethiopia is included.
        |
        */

        $exclusivePhrases = [
            'only citizens of',
            'open only to',
            'restricted to',
            'limited to citizens',
            'must be a citizen of',
            'citizens of the following countries',
            'only nationals of',
            'open exclusively to',
            'exclusively for citizens of',
        ];

        if ($this->mentions($low, $exclusivePhrases)) {

            $exclusiveCountries = $this->extractExclusiveCountries($low);

            /*
            |--------------------------------------------------------------------------
            | Ethiopia is explicitly included in the restricted list
            |--------------------------------------------------------------------------
            |
            | Example:
            | "Open only to Kenya, France and Ethiopia."
            |
            */

            if ($this->containsEthiopia($exclusiveCountries)) {
                return [
                    'status' => 'eligible',
                    'reasoning' => 'The opportunity is restricted to specific countries, and Ethiopia is included in the eligible country list.',
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | We found a restricted-country list and Ethiopia is NOT included.
            |--------------------------------------------------------------------------
            */

            if (!empty($exclusiveCountries)) {
                return [
                    'status' => 'not_eligible',
                    'reasoning' =>
                        'The opportunity is restricted to specific countries (' .
                        implode(', ', $exclusiveCountries) .
                        '), and Ethiopia is not included.',
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | Exclusive language exists, but we couldn't confidently extract
            | the countries.
            |--------------------------------------------------------------------------
            |
            | Don't incorrectly reject the Ethiopian applicant.
            |
            */

            $reasoning[] =
                'Eligibility uses exclusive citizenship language, but the specific eligible countries could not be determined confidently.';
        }

        /*
        |--------------------------------------------------------------------------
        | 4. Open to all countries / international applicants
        |--------------------------------------------------------------------------
        */

        if ($this->mentions($low, [
            'international students',
            'open to all nationalities',
            'all nationalities',
            'open to all countries',
            'all countries',
            'worldwide',
            'open to international',
            'students from any country',
            'from any country',
            'any nationality',
            'international applicants',
            'open to foreign students',
            'regardless of nationality',
            'regardless of citizenship',
        ])) {
            return [
                'status' => 'eligible',
                'reasoning' =>
                    'Opportunity is open to international students/applicants worldwide; Ethiopian applicants qualify.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 5. Africa-focused opportunities
        |--------------------------------------------------------------------------
        */

        if ($this->mentions($low, [
            'african countries',
            'african students',
            'african citizens',
            'citizens of africa',
            'african applicants',
            'applicants from africa',
            'students from africa',
        ])) {
            return [
                'status' => 'eligible',
                'reasoning' =>
                    'Opportunity is open to African applicants, and Ethiopia is an African country.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 6. Developing-country opportunities
        |--------------------------------------------------------------------------
        |
        | This is less explicit than "African countries", so we use
        | potentially_eligible rather than directly saying eligible.
        |
        */

        if ($this->mentions($low, [
            'developing countries',
            'developing-country applicants',
            'applicants from developing countries',
            'students from developing countries',
            'low-income countries',
            'lower-income countries',
        ])) {
            return [
                'status' => 'potentially_eligible',
                'reasoning' =>
                    'The opportunity refers to developing or lower-income countries. Ethiopia may qualify, but the eligibility wording does not explicitly mention Ethiopia.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 7. Check structured eligible_countries data
        |--------------------------------------------------------------------------
        |
        | This is useful if your extraction/AI layer already produced:
        |
        | 'eligible_countries' => [
        |     'Kenya',
        |     'France',
        |     'Ethiopia'
        | ]
        |
        */

        $eligibleCountries = $extracted['eligible_countries'] ?? [];

        if (is_array($eligibleCountries) && count($eligibleCountries) > 0) {

            $normalizedEligibleCountries = array_map(
                fn ($country) => $this->normalizeCountry((string) $country),
                $eligibleCountries
            );

            /*
            |--------------------------------------------------------------------------
            | Ethiopia explicitly exists in structured country list
            |--------------------------------------------------------------------------
            */

            if (in_array('ethiopia', $normalizedEligibleCountries, true)) {
                return [
                    'status' => 'eligible',
                    'reasoning' =>
                        'The structured eligible-countries list explicitly includes Ethiopia.',
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | Africa appears in structured list
            |--------------------------------------------------------------------------
            */

            if (
                in_array('africa', $normalizedEligibleCountries, true) ||
                in_array('african countries', $normalizedEligibleCountries, true)
            ) {
                return [
                    'status' => 'potentially_eligible',
                    'reasoning' =>
                        'The eligible-countries data refers to Africa; Ethiopia is likely included, but Ethiopia is not explicitly listed.',
                ];
            }
        }

        /*
        |--------------------------------------------------------------------------
        | 8. Remote / virtual opportunity
        |--------------------------------------------------------------------------
        |
        | This check MUST run before the "nothing was stated" verdict below.
        | Job-board pages for international roles almost never print a
        | citizenship statement, so they used to fall through to rule 9 and get
        | parked on "unknown" even when the listing said "remote worldwide".
        |
        */

        if ($this->mentions($low, [
            'remote',
            'virtual',
            'work from anywhere',
            'work from home',
            'online',
        ])) {
            return [
                'status' => 'potentially_eligible',
                'reasoning' => 'The opportunity is remote/virtual, which typically allows applicants from anywhere.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 9. Source explicitly states there are no restrictions
        |--------------------------------------------------------------------------
        |
        | "No eligibility requirements listed" is a positive statement that the
        | opportunity is unrestricted, which is a different (and more useful)
        | answer than "we could not tell".
        |
        */

        if ($this->mentions($low, [
            'no eligibility requirements listed',
            'eligibility not specified',
            'eligibility requirements not specified',
            'eligibility information is not available',
            'no citizenship requirements listed',
            'open to everyone',
            'no restrictions',
        ])) {
            return [
                'status' => 'potentially_eligible',
                'reasoning' =>
                    'The source lists no eligibility or citizenship restrictions, so Ethiopian applicants are not excluded.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 10. Nothing at all was extracted
        |--------------------------------------------------------------------------
        */

        if (trim($text) === '') {
            return [
                'status' => 'unknown',
                'reasoning' =>
                    'No eligibility information was found on the opportunity page, so Ethiopian eligibility cannot be determined.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 11. Eligibility exists but Ethiopia cannot be determined
        |--------------------------------------------------------------------------
        */

        $reasoning[] =
            'Eligibility requirements are present but do not clearly include or exclude Ethiopian applicants.';

        return [
            'status' => 'unknown',
            'reasoning' =>
                implode(' ', array_unique($reasoning))
                ?: 'Eligibility requirements are unclear.',
        ];
    }

    /**
     * Collect all relevant evidence from extracted opportunity data.
     */
    protected function collectEvidenceText(array $extracted): string
    {
        $parts = [
            $extracted['eligibility_requirements'] ?? null,
            $extracted['citizenship_requirements'] ?? null,
            $extracted['description'] ?? null,
            // The pipeline already classifies remote/hybrid/onsite. A remote
            // role is strong evidence that location does not restrict the
            // applicant pool, and it is frequently the ONLY eligibility signal
            // on a job-board page.
            $extracted['location_type'] ?? null,
        ];

        if (
            isset($extracted['eligible_countries']) &&
            is_array($extracted['eligible_countries'])
        ) {
            $parts[] = implode(
                ', ',
                $extracted['eligible_countries']
            );
        }

        return implode(
            ' ',
            array_filter(
                $parts,
                fn ($p) =>
                    is_string($p) &&
                    trim($p) !== ''
            )
        );
    }

    /**
     * Check whether the text contains one of the given phrases.
     */
    protected function mentions(string $low, array $phrases): bool
    {
        foreach ($phrases as $phrase) {
            if (str_contains($low, strtolower($phrase))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Extract countries from an exclusive eligibility statement.
     *
     * Example:
     *
     * "open only to citizens of kenya, france and ethiopia"
     *
     * returns:
     *
     * [
     *     'Kenya',
     *     'France',
     *     'Ethiopia'
     * ]
     */
    protected function extractExclusiveCountries(string $low): array
    {
        $countries = [
            'ethiopia',
            'kenya',
            'uganda',
            'tanzania',
            'rwanda',
            'nigeria',
            'ghana',
            'south africa',
            'egypt',
            'united states',
            'usa',
            'us',
            'canada',
            'united kingdom',
            'uk',
            'england',
            'china',
            'india',
            'france',
            'germany',
            'japan',
            'australia',
            'new zealand',
            'netherlands',
            'sweden',
            'norway',
            'finland',
            'denmark',
            'south korea',
            'singapore',
            'brazil',
            'mexico',
            'russia',
            'italy',
            'spain',
            'portugal',
            'belgium',
            'switzerland',
            'ireland',
            'austria',
            'poland',
            'ghana',
            'senegal',
            'morocco',
            'tunisia',
            'algeria',
        ];

        $found = [];

        foreach ($countries as $country) {
            $pattern = '/\b' . preg_quote($country, '/') . '\b/i';

            if (preg_match($pattern, $low)) {
                $found[] = $this->normalizeCountry($country);
            }
        }

        return array_values(
            array_unique($found)
        );
    }

    /**
     * Normalize country names and aliases.
     */
    protected function normalizeCountry(string $country): string
    {
        $country = strtolower(trim($country));

        $aliases = [
            'ethiopian' => 'ethiopia',

            'usa' => 'united states',
            'us' => 'united states',
            'united states of america' => 'united states',

            'uk' => 'united kingdom',
            'england' => 'united kingdom',

            'uae' => 'united arab emirates',

            'south korea' => 'south korea',
            'republic of korea' => 'south korea',
        ];

        return $aliases[$country] ?? $country;
    }

    /**
     * Check whether the country list contains Ethiopia.
     */
    protected function containsEthiopia(array $countries): bool
    {
        foreach ($countries as $country) {
            if ($this->normalizeCountry($country) === 'ethiopia') {
                return true;
            }
        }

        return false;
    }
}