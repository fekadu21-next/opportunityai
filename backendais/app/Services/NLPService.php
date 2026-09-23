<?php

namespace App\Services;

class NLPService
{
    public function extractKeywords(string $query): array
    {
        $queryLower = strtolower(trim($query));
        $queryOriginal = trim($query);

        // Amharic & common local terms → normalize to English tokens for filtering
        $amharicMap = [
            'ስኮላርሺፕ' => 'scholarship',
            'ኢንተርንሽፕ' => 'internship',
            'ሥራ' => 'job',
            'ስራ' => 'job',
            'አገር አቀፍ' => 'national',
            'ብሔራዊ' => 'national',
            'ዓለም አቀፍ' => 'international',
            'የመጀመሪያ ዲግሪ' => 'bachelor undergraduate',
            'ማስተር' => 'masters',
            'ዶክትሬት' => 'phd',
            'ጀርመን' => 'germany',
            'ኢትዮጵያ' => 'ethiopia',
            'ካናዳ' => 'canada',
        ];

        foreach ($amharicMap as $am => $en) {
            if (str_contains($queryOriginal, $am)) {
                $queryLower .= ' ' . $en;
            }
        }

        $category = null;
        $country = null;
        $degree = null;
        $funding = null;
        $studyField = null;
        $locationType = null;
        $tags = [];

        // =========================
        // ✅ CATEGORY (ONLY 3 TYPES)
        // =========================
        if (str_contains($queryLower, 'scholarship')) {
            $category = 'Scholarship';
        } elseif (str_contains($queryLower, 'internship')) {
            $category = 'Internship';
        } elseif (str_contains($queryLower, 'job')) {
            $category = 'Job';
        }

        // =========================
        // ✅ DEGREE
        // =========================
        if (str_contains($queryLower, 'phd')) {
            $degree = 'PhD';
        } elseif (str_contains($queryLower, 'master') || str_contains($queryLower, 'msc')) {
            $degree = 'Master';
        } elseif (str_contains($queryLower, 'bachelor')) {
            $degree = 'Bachelor';
        }

        // =========================
        // ✅ FUNDING
        // =========================
        if (str_contains($queryLower, 'fully funded')) {
            $funding = 'Fully Funded';
        } elseif (str_contains($queryLower, 'partial')) {
            $funding = 'Partial';
        }

        // =========================
        // ✅ LOCATION TYPE
        // =========================
        if (str_contains($queryLower, 'remote') || str_contains($queryLower, 'online')) {
            $locationType = 'Remote';
        } elseif (str_contains($queryLower, 'onsite')) {
            $locationType = 'Onsite';
        }

        // =========================
        // ✅ COUNTRY (CONTROLLED LIST)
        // =========================
        // =========================
        // ✅ COUNTRY & REGION RECOGNITION
        // =========================
        // NOTE: Country mentions are treated as a LOCATION filter. Terms like
        // "ethiopian students" describe the audience (who may apply), not where
        // the opportunity is located, so we must NOT map "ethiopian" to an
        // Ethiopia location. The ethiopian_eligibility filter handles audience.
        $countries = [
            'germany' => 'Germany',
            'canada' => 'Canada',
            'usa' => 'United States', 'us' => 'United States',
            'united states' => 'United States',
            'uk' => 'United Kingdom', 'united kingdom' => 'United Kingdom',
            'australia' => 'Australia',
            'france' => 'France',
            'netherlands' => 'Netherlands', 'netherland' => 'Netherlands',
            'china' => 'China',
            'ethiopia' => 'Ethiopia',
        ];

        foreach ($countries as $c => $countryName) {
            if (preg_match('/\b' . preg_quote($c, '/') . '\b/i', $queryLower)) {
                $country = $countryName;
                break;
            }
        }

        // Region / Continents and special scopes fallback
        if (!$country) {
            if (preg_match('/\b(europe|european|eu)\b/i', $queryLower)) {
                $country = 'Europe';
            } elseif (preg_match('/\b(africa|african)\b/i', $queryLower)) {
                $country = 'Africa';
            } elseif (preg_match('/\b(asia|asian)\b/i', $queryLower)) {
                $country = 'Asia';
            } elseif (str_contains($queryLower, 'international')) {
                $country = 'International';
            } elseif (str_contains($queryLower, 'national')) {
                $country = 'Ethiopia'; // National means Ethiopia only
            } elseif (str_contains($queryLower, 'worldwide')) {
                $country = 'Worldwide';
            }
        }

        // =========================
        // ✅ STUDY FIELD
        // =========================
        $fields = [
            'computer science',
            'engineering',
            'business',
            'medicine',
            'law',
            'data science'
        ];

        foreach ($fields as $field) {
            if (str_contains($queryLower, $field)) {
                $studyField = ucwords($field);
                break;
            }
        }

        // =========================
        // ✅ TAGS (AUTO BUILD)
        // =========================
        if ($category) $tags[] = strtolower($category);
        if ($degree) $tags[] = strtolower($degree);
        if ($funding) $tags[] = strtolower($funding);
        if ($country) $tags[] = strtolower($country);
        if ($studyField) $tags[] = strtolower($studyField);

        // =========================
        // ✅ TRUSTED SOURCE RECOGNITION
        // =========================
        $recognizedTrustedSources = [];
        $trustedSourcePatterns = [
            'un.org' => 'United Nations',
            'undp.org' => 'UNDP',
            'unesco.org' => 'UNESCO',
            'who.int' => 'World Health Organization',
            'worldbank.org' => 'World Bank',
            'daad.de' => 'DAAD',
            'erasmusplus.eu' => 'Erasmus+',
            'fulbright.org' => 'Fulbright',
            'chevening.org' => 'Chevening',
            'commonwealthscholarships.org' => 'Commonwealth',
            'au.int' => 'African Union',
            'igad.int' => 'IGAD',
            'moe.gov.et' => 'Ethiopian Ministry of Education',
            'oxfam.org' => 'Oxfam',
            'redcross.org' => 'Red Cross',
            'savethechildren.net' => 'Save the Children',
            'worldvision.org' => 'World Vision',
        ];

        foreach ($trustedSourcePatterns as $domain => $orgName) {
            if (str_contains($queryLower, $domain) || str_contains($queryLower, strtolower($orgName))) {
                $recognizedTrustedSources[] = $orgName;
                $tags[] = 'trusted_source';
            }
        }

        // =========================
        // ✅ TYPO CORRECTIONS
        // =========================
        $typos = [
            '/\bjobbs\b/i' => 'jobs',
            '/\bscholorships?\b/i' => 'scholarship',
            '/\binternshps?\b/i' => 'internship',
            '/\bopurtunity\b/i' => 'opportunity',
            '/\bopertunity\b/i' => 'opportunity',
            '/\bopportunites\b/i' => 'opportunities',
            '/\bmathers\b/i' => 'masters',
            '/\bpayed\b/i' => 'paid',
            '/\bfullstack\b/i' => 'full stack',
            '/\bdevelopement\b/i' => 'development',
            '/\bnetherland\b/i' => 'netherlands',
        ];
        $queryLower = preg_replace(array_keys($typos), array_values($typos), $queryLower);

        // =========================
        // ✅ CLEAN KEYWORDS
        // =========================
        $stopwords = [
            'scholarship','scholarships',
            'internship','internships',
            'job','jobs',
            'phd','masters','msc','bachelor','degree','degrees',
            'fully funded','partial',
            'national','international',
            'remote','online','onsite',
            'europe','european','eu',
            'africa','african','asia','asian',
            'in','for','at','with'
        ];

        if ($country && !in_array($country, ['Ethiopia', 'Europe', 'Africa', 'Asia', 'International', 'Worldwide'], true)) {
            $stopwords[] = strtolower($country);
            // Also remove common adjective forms so "Ethiopian" does not linger in keywords
            $adjectiveForms = [
                'ethiopia' => ['ethiopian'],
                'united states' => ['american'],
                'united kingdom' => ['british'],
                'germany' => ['german'],
                'canada' => ['canadian'],
                'australia' => ['australian'],
                'france' => ['french'],
                'netherlands' => ['dutch'],
                'china' => ['chinese'],
            ];
            foreach ($adjectiveForms[strtolower($country)] ?? [] as $form) {
                $stopwords[] = $form;
            }
        }

        $keywords = $queryLower;
        foreach ($stopwords as $word) {
            $keywords = preg_replace('/\b' . preg_quote($word, '/') . '\b/i', '', $keywords);
        }

        $keywords = preg_replace('/\s+/', ' ', $keywords);
        $keywords = trim($keywords);

        // =========================
        // ✅ RETURN FINAL STRUCTURE
        // =========================
        return [
            'keywords'       => $keywords,
            'category'       => $category,
            'country'        => $country,
            'degree'         => $degree,
            'funding'        => $funding,
            'study_field'    => $studyField,
            'location_type'  => $locationType,
            'tags'           => $tags,
            'trusted_sources'=> $recognizedTrustedSources,
        ];
    }
}