<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FraudDetectionService
{
    private array $suspiciousKeywords = [
        'wire transfer', 'western union', 'moneygram', 'bitcoin', 'crypto',
        'processing fee', 'application fee', 'registration fee', 'payment required',
        'too good to be true', 'act now', 'limited time only', 'urgent',
        'no experience needed', 'work from home', 'earn quick money',
        'telegram', 'whatsapp only', 'gmail.com only', 'yahoo.com only',
        'personal email', 'free email', 'no interview', 'guaranteed job',
        'send money', 'pay to apply', 'buy your way in', 'pay for visa',
    ];

    private array $trustedOrganizations = [
        // International Organizations
        'United Nations', 'UN', 'UNDP', 'UNESCO', 'WHO', 'World Bank', 'IMF',
        'African Union', 'AU', 'IGAD', 'ECOWAS', 'SADC',
        
        // Scholarship Programs
        'DAAD', 'Erasmus+', 'Fulbright', 'Chevening', 'Commonwealth',
        'Rotary Foundation', 'Mastercard Foundation', 'Ford Foundation',
        'Rockefeller Foundation', 'Schwarzman Scholars', 'Rhodes Scholarship',
        
        // Government Agencies
        'Department of State', 'Foreign Affairs', 'International Development',
        'USAID', 'DFID', 'GIZ', 'JICA', 'SIDA', 'NORAD', 'CIDA',
        
        // Ethiopian Institutions
        'Addis Ababa University', 'University of Gondar', 'Hawassa University',
        'Jimma University', 'Bahir Dar University', 'Mekelle University',
        'Ethiopian Ministry of Education', 'Ethiopian Civil Service University',
        
        // Reputable NGOs
        'Oxfam', 'Red Cross', 'Save the Children', 'World Vision',
        'Amnesty International', 'Human Rights Watch', 'CARE',
        
        // Tech Companies (for legitimate jobs)
        'Google', 'Microsoft', 'Amazon', 'Facebook', 'Apple', 'IBM',
        'Cisco', 'Intel', 'Oracle', 'SAP', 'Salesforce',
    ];

    private array $trustedEmailDomains = [
        '.gov', '.gov.et', '.edu', '.ac.uk', '.edu.au', '.edu.ca',
        '@un.org', '@undp.org', '@worldbank.org', '@who.int', '@unesco.org',
        '@daad.de', '@erasmusplus.eu', '@fulbright.org', '@chevening.org',
    ];

    private array $suspiciousDomains = [
        'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
        'protonmail.com', 'tempmail.com', '10minutemail.com',
        'telegram.org', 'whatsapp.com', 'facebook.com', 'instagram.com',
    ];

    /**
     * Validate opportunity for fraud indicators
     */
    public function validateOpportunity(array $opportunityData): array
    {
        $risks = [];
        $score = 100;

        // Check for suspicious keywords
        $keywordRisks = $this->checkSuspiciousKeywords($opportunityData);
        if (!empty($keywordRisks)) {
            $risks[] = ['type' => 'suspicious_keywords', 'details' => $keywordRisks];
            $score -= count($keywordRisks) * 10;
        }

        // Verify organization legitimacy
        $orgCheck = $this->verifyOrganizationLegitimacy($opportunityData['organization'] ?? '');
        if (!$orgCheck['is_trusted']) {
            $risks[] = ['type' => 'unverified_organization', 'details' => $orgCheck];
            $score -= 30;
        }

        // Check email domain credibility
        $emailCheck = $this->checkEmailDomain($opportunityData);
        if (!$emailCheck['is_credible']) {
            $risks[] = ['type' => 'suspicious_email', 'details' => $emailCheck];
            $score -= 20;
        }

        // Verify URL authenticity
        $urlCheck = $this->verifyUrlAuthenticity($opportunityData['official_url'] ?? '');
        if (!$urlCheck['is_authentic']) {
            $risks[] = ['type' => 'suspicious_url', 'details' => $urlCheck];
            $score -= 25;
        }

        // Check for unrealistic promises
        $promiseCheck = $this->checkUnrealisticPromises($opportunityData);
        if (!empty($promiseCheck)) {
            $risks[] = ['type' => 'unrealistic_promises', 'details' => $promiseCheck];
            $score -= 15;
        }

        // Verify funding claims
        $fundingCheck = $this->verifyFundingClaims($opportunityData);
        if (!$fundingCheck['is_realistic']) {
            $risks[] = ['type' => 'suspicious_funding', 'details' => $fundingCheck];
            $score -= 10;
        }

        return [
            'is_legitimate' => $score > 70,
            'confidence_score' => max(0, $score),
            'risk_factors' => $risks,
            'recommendation' => $score > 70 ? 'approve' : ($score > 50 ? 'review' : 'reject'),
        ];
    }

    /**
     * Check for suspicious keywords in opportunity text
     */
    private function checkSuspiciousKeywords(array $data): array
    {
        $found = [];
        $text = strtolower(implode(' ', [
            $data['title'] ?? '',
            $data['description'] ?? '',
            $data['requirements'] ?? '',
            $data['benefits'] ?? '',
        ]));

        foreach ($this->suspiciousKeywords as $keyword) {
            if (str_contains($text, strtolower($keyword))) {
                $found[] = $keyword;
            }
        }

        return $found;
    }

    /**
     * Verify if organization is trusted
     */
    private function verifyOrganizationLegitimacy(string $orgName): array
    {
        if (empty($orgName)) {
            return ['is_trusted' => false, 'reason' => 'No organization provided'];
        }

        $orgNameLower = strtolower($orgName);

        foreach ($this->trustedOrganizations as $trusted) {
            if (str_contains($orgNameLower, strtolower($trusted))) {
                return ['is_trusted' => true, 'matched_with' => $trusted];
            }
        }

        // Additional checks could be added here:
        // - Check if organization has valid website
        // - Verify domain registration
        // - Check business registries
        // - Cross-reference with official databases

        return ['is_trusted' => false, 'reason' => 'Organization not in trusted list'];
    }

    /**
     * Check email domain credibility
     */
    private function checkEmailDomain(array $data): array
    {
        // Extract email from description or requirements
        $text = implode(' ', [
            $data['description'] ?? '',
            $data['requirements'] ?? '',
        ]);

        // Extract email addresses
        preg_match_all('/[\w\.-]+@[\w\.-]+\.\w+/', $text, $emails);
        $foundEmails = $emails[0] ?? [];

        if (empty($foundEmails)) {
            return ['is_credible' => true, 'reason' => 'No emails found in text'];
        }

        foreach ($foundEmails as $email) {
            $domain = substr(strrchr($email, '@'), 1);

            // Check if it's a trusted domain
            foreach ($this->trustedEmailDomains as $trusted) {
                if (str_contains($domain, $trusted)) {
                    return ['is_credible' => true, 'email' => $email, 'domain' => $domain];
                }
            }

            // Check if it's a suspicious domain
            foreach ($this->suspiciousDomains as $suspicious) {
                if (str_contains($domain, $suspicious)) {
                    return ['is_credible' => false, 'email' => $email, 'domain' => $domain, 'reason' => 'Free email domain'];
                }
            }
        }

        return ['is_credible' => true, 'reason' => 'Email domains appear acceptable'];
    }

    /**
     * Verify URL authenticity
     */
    private function verifyUrlAuthenticity(string $url): array
    {
        if (empty($url)) {
            return ['is_authentic' => false, 'reason' => 'No URL provided'];
        }

        $parsedUrl = parse_url($url);
        $domain = $parsedUrl['host'] ?? '';

        // Check for trusted domains
        foreach ($this->trustedEmailDomains as $trusted) {
            if (str_contains($domain, $trusted)) {
                return ['is_authentic' => true, 'domain' => $domain];
            }
        }

        // Check for suspicious patterns
        if (str_contains($domain, 'bit.ly') || str_contains($domain, 'tinyurl.com')) {
            return ['is_authentic' => false, 'domain' => $domain, 'reason' => 'URL shortener'];
        }

        // Check for IP address instead of domain
        if (preg_match('/^\d+\.\d+\.\d+\.\d+$/', $domain)) {
            return ['is_authentic' => false, 'domain' => $domain, 'reason' => 'IP address instead of domain'];
        }

        // Check for HTTP instead of HTTPS
        if (($parsedUrl['scheme'] ?? '') !== 'https') {
            return ['is_authentic' => false, 'domain' => $domain, 'reason' => 'Not using HTTPS'];
        }

        return ['is_authentic' => true, 'domain' => $domain];
    }

    /**
     * Check for unrealistic promises
     */
    private function checkUnrealisticPromises(array $data): array
    {
        $warnings = [];
        $text = strtolower(implode(' ', [
            $data['title'] ?? '',
            $data['description'] ?? '',
            $data['benefits'] ?? '',
        ]));

        $unrealisticPatterns = [
            '/\$?\d{4,}\s*(per|daily|hourly)/i' => 'Unrealistically high salary',
            '/guaranteed\s*(job|visa|admission)/i' => 'Guarantees are suspicious',
            '/no\s*(experience|degree|interview)\s*required/i' => 'Too good to be true',
            '/instant\s*(hire|approval|admission)/i' => 'Instant promises are suspicious',
            '/100%\s*(guaranteed|sure|certain)/i' => 'Absolute guarantees are unrealistic',
        ];

        foreach ($unrealisticPatterns as $pattern => $warning) {
            if (preg_match($pattern, $text)) {
                $warnings[] = $warning;
            }
        }

        return $warnings;
    }

    /**
     * Verify funding claims are realistic
     */
    private function verifyFundingClaims(array $data): array
    {
        $funding = $data['funding'] ?? '';
        $benefits = $data['benefits'] ?? '';

        if (empty($funding) && empty($benefits)) {
            return ['is_realistic' => true, 'reason' => 'No funding claims to verify'];
        }

        $text = strtolower($funding . ' ' . $benefits);

        // Check for unrealistic funding amounts
        if (preg_match('/\$?\d{5,}\s*(per|monthly|weekly)/i', $text)) {
            return ['is_realistic' => false, 'reason' => 'Unrealistically high funding amount'];
        }

        // Check for suspicious funding conditions
        $suspiciousFunding = [
            'pay for funding', 'buy scholarship', 'purchase grant',
            'invest to receive', 'pay to get funded',
        ];

        foreach ($suspiciousFunding as $pattern) {
            if (str_contains($text, $pattern)) {
                return ['is_realistic' => false, 'reason' => 'Payment required for funding'];
            }
        }

        return ['is_realistic' => true, 'reason' => 'Funding claims appear realistic'];
    }

    /**
     * Add organization to trusted list (admin function)
     */
    public function addTrustedOrganization(string $orgName): void
    {
        if (!in_array($orgName, $this->trustedOrganizations)) {
            $this->trustedOrganizations[] = $orgName;
            Log::info('Added organization to trusted list', ['organization' => $orgName]);
        }
    }

    /**
     * Remove organization from trusted list (admin function)
     */
    public function removeTrustedOrganization(string $orgName): void
    {
        $key = array_search($orgName, $this->trustedOrganizations);
        if ($key !== false) {
            unset($this->trustedOrganizations[$key]);
            Log::info('Removed organization from trusted list', ['organization' => $orgName]);
        }
    }
}