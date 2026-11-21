<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TypoCorrectionService
{
    private EmbeddingService $embeddingService;

    public function __construct(EmbeddingService $embeddingService)
    {
        $this->embeddingService = $embeddingService;
    }

    /**
     * Correct typos in search query using AI (Gemini)
     * Falls back to hardcoded patterns if AI is unavailable
     *
     * @param string $query Original user query
     * @return string Corrected query
     */
    public function correct(string $query): string
    {
        $query = trim($query);
        if (empty($query)) {
            return $query;
        }

        // Try AI-based correction first
        if ($this->embeddingService->isAvailable()) {
            $corrected = $this->aiCorrect($query);
            if ($corrected !== null && $corrected !== $query) {
                Log::info('Typo corrected by AI', [
                    'original' => $query,
                    'corrected' => $corrected,
                ]);
                return $corrected;
            }
        }

        // Fallback to hardcoded patterns
        return $this->fallbackCorrect($query);
    }

    /**
     * Use Gemini AI to correct typos
     */
    protected function aiCorrect(string $query): ?string
    {
        $cacheKey = 'typo_correction:' . md5($query);
        $cacheTtl = 86400; // 24 hours

        // Check cache
        if (Cache::has($cacheKey)) {
            return Cache::get($cacheKey);
        }

        try {
            $prompt = "You are a search query optimizer. Correct any typos in this search query for scholarship/internship/job/training opportunities. Return ONLY the corrected query, no explanation. Keep all technical terms (like 'developer', 'engineer', 'software') unchanged even if they seem like typos.\n\nQuery: {$query}";

            // Use the embedding service's HTTP client to call Gemini
            $apiKey = config('services.gemini.api_key');
            if (!$apiKey) {
                return null;
            }

            $client = new \GuzzleHttp\Client();
            $response = $client->post(
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}",
                [
                    'json' => [
                        'contents' => [
                            [
                                'parts' => [
                                    ['text' => $prompt]
                                ]
                            ]
                        ],
                        'generationConfig' => [
                            'temperature' => 0.1,
                            'maxOutputTokens' => 100,
                        ]
                    ],
                    'timeout' => 10,
                ]
            );

            $data = json_decode($response->getBody()->getContents(), true);

            if (isset($data['candidates'][0]['content']['parts'][0]['text'])) {
                $corrected = trim($data['candidates'][0]['content']['parts'][0]['text']);

                // Validate that AI didn't change the query too much
                if ($this->isValidCorrection($query, $corrected)) {
                    Cache::put($cacheKey, $corrected, $cacheTtl);
                    return $corrected;
                }
            }
        } catch (\Throwable $e) {
            Log::warning('AI typo correction failed', [
                'query' => $query,
                'error' => $e->getMessage(),
            ]);
        }

        return null;
    }

    /**
     * Validate that the AI correction is reasonable
     * Prevents AI from completely changing the user's intent
     */
    protected function isValidCorrection(string $original, string $corrected): bool
    {
        // Same or empty
        if ($original === $corrected || empty($corrected)) {
            return false;
        }

        // Too different (more than 50% length change)
        $originalLen = strlen($original);
        $correctedLen = strlen($corrected);
        if (abs($correctedLen - $originalLen) / max($originalLen, 1) > 0.5) {
            return false;
        }

        // Must contain at least one word from original
        $originalWords = array_filter(explode(' ', strtolower($original)));
        $correctedWords = array_filter(explode(' ', strtolower($corrected)));

        foreach ($originalWords as $word) {
            if (in_array($word, $correctedWords)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Fallback hardcoded typo correction patterns
     */
    protected function fallbackCorrect(string $query): string
    {
        $queryLower = strtolower($query);

        $typos = [
            '/\b(remoe|remot|rmote)\b/i' => 'remote',
            '/\b(fullstack|fullstak|fulstack)\b/i' => 'full stack',
            '/\b(devloper|developr|developper)\b/i' => 'developer',
            '/\b(developement|devlopment)\b/i' => 'development',
            '/\b(softwear|softwere)\b/i' => 'software',
            '/\b(enginer|engneer|enginear)\b/i' => 'engineer',
            '/\bprograming\b/i' => 'programming',
            '/\b(fontend|front-end)\b/i' => 'frontend',
            '/\b(bacend|back-end)\b/i' => 'backend',
            '/\bjobbs\b/i' => 'jobs',
            '/\b(scholorships?|scholaship|scholrship)\b/i' => 'scholarship',
            '/\b(internshps?|internshipp)\b/i' => 'internship',
            '/\b(tarining|trainig|trainning|traning)\b/i' => 'training',
            '/\b(competion|compitition|compitation|compitaion|compitations|compitiaon|compatition)\b/i' => 'competition',
            '/\b(opurtunity|opertunity)\b/i' => 'opportunity',
            '/\bopportunites\b/i' => 'opportunities',
            '/\bmathers\b/i' => 'masters',
            '/\bpayed\b/i' => 'paid',
            '/\bnetherland\b/i' => 'netherlands',
            '/\bacounting\b/i' => 'accounting',
            '/\bfinace\b/i' => 'finance',
            '/\bdata sceince\b/i' => 'data science',
            '/\bmaching learning\b/i' => 'machine learning',
            '/\bartifical intelligence\b/i' => 'artificial intelligence',
            '/\bweb develeopment\b/i' => 'web development',
            '/\bmobile develpment\b/i' => 'mobile development',
            '/\bcluod computing\b/i' => 'cloud computing',
            '/\bcyber secruity\b/i' => 'cybersecurity',
            '/\bblockchain\b/i' => 'blockchain',
            '/\bdevops\b/i' => 'devops',
            '/\bui ux\b/i' => 'ui/ux',
            '/\buser interface\b/i' => 'user interface',
            '/\buser experience\b/i' => 'user experience',
            '/\bproject managment\b/i' => 'project management',
            '/\bbusiness analtyics\b/i' => 'business analytics',
            '/\bdigital markting\b/i' => 'digital marketing',
            '/\bsocial media\b/i' => 'social media',
            '/\bcontent writng\b/i' => 'content writing',
            '/\bgraphic desing\b/i' => 'graphic design',
            '/\bnetwrok engineering\b/i' => 'network engineering',
            '/\bsystem adminstration\b/i' => 'system administration',
            '/\bdatabase adminstration\b/i' => 'database administration',
            '/\bquailty assurance\b/i' => 'quality assurance',
            '/\bsoftwrae testing\b/i' => 'software testing',
            '/\bprodcut management\b/i' => 'product management',
            '/\bhuman resoruces\b/i' => 'human resources',
            '/\bpublic healt\b/i' => 'public health',
            '/\benvironmental sceince\b/i' => 'environmental science',
            '/\bagricultural sceince\b/i' => 'agricultural science',
            '/\bmechnical engineering\b/i' => 'mechanical engineering',
            '/\bcivil engineering\b/i' => 'civil engineering',
            '/\belectrical engineering\b/i' => 'electrical engineering',
            '/\bchemical engineering\b/i' => 'chemical engineering',
            '/\bindustrial engineering\b/i' => 'industrial engineering',
            '/\baerospace engineering\b/i' => 'aerospace engineering',
            '/\bbiomedical engineering\b/i' => 'biomedical engineering',
            '/\bmaterial sceince\b/i' => 'material science',
            '/\bnanotechnology\b/i' => 'nanotechnology',
            '/\brenewable energy\b/i' => 'renewable energy',
            '/\bsustainable development\b/i' => 'sustainable development',
            '/\bclimate change\b/i' => 'climate change',
            '/\benviromental protection\b/i' => 'environmental protection',
            '/\bwildlife conservation\b/i' => 'wildlife conservation',
            '/\bmarine biology\b/i' => 'marine biology',
            '/\bbotany\b/i' => 'botany',
            '/\bzoology\b/i' => 'zoology',
            '/\bgenetics\b/i' => 'genetics',
            '/\bbiochemistry\b/i' => 'biochemistry',
            '/\bmicrobiology\b/i' => 'microbiology',
            '/\bimmunology\b/i' => 'immunology',
            '/\bpharmacology\b/i' => 'pharmacology',
            '/\bneuroscience\b/i' => 'neuroscience',
            '/\bpsychology\b/i' => 'psychology',
            '/\bsociology\b/i' => 'sociology',
            '/\banthropology\b/i' => 'anthropology',
            '/\bpolitical sceince\b/i' => 'political science',
            '/\beconomics\b/i' => 'economics',
            '/\binternational relations\b/i' => 'international relations',
            '/\bpublic policy\b/i' => 'public policy',
            '/\blaw and policy\b/i' => 'law and policy',
            '/\binternational law\b/i' => 'international law',
            '/\bhuman rights\b/i' => 'human rights',
            '/\bgender studies\b/i' => 'gender studies',
            '/\bdevelopment studies\b/i' => 'development studies',
            '/\burban planning\b/i' => 'urban planning',
            '/\bregional planning\b/i' => 'regional planning',
            '/\barchitecture\b/i' => 'architecture',
            '/\burban design\b/i' => 'urban design',
            '/\blandscape architecture\b/i' => 'landscape architecture',
            '/\binterior design\b/i' => 'interior design',
            '/\bfashion design\b/i' => 'fashion design',
            '/\bindustrial design\b/i' => 'industrial design',
            '/\bgraphic desing\b/i' => 'graphic design',
            '/\bvisual arts\b/i' => 'visual arts',
            '/\bfine arts\b/i' => 'fine arts',
            '/\bmusic\b/i' => 'music',
            '/\bperforming arts\b/i' => 'performing arts',
            '/\bfilm studies\b/i' => 'film studies',
            '/\bmedia studies\b/i' => 'media studies',
            '/\bjournalism\b/i' => 'journalism',
            '/\bcommunication studies\b/i' => 'communication studies',
            '/\blibrary science\b/i' => 'library science',
            '/\binformation science\b/i' => 'information science',
            '/\bmuseum studies\b/i' => 'museum studies',
            '/\bcultural heritage\b/i' => 'cultural heritage',
            '/\btourism\b/i' => 'tourism',
            '/\bhospitality management\b/i' => 'hospitality management',
            '/\bculinary arts\b/i' => 'culinary arts',
            '/\bsports management\b/i' => 'sports management',
            '/\bphysical education\b/i' => 'physical education',
            '/\bcoaching\b/i' => 'coaching',
            '/\bathletic training\b/i' => 'athletic training',
            '/\bexercise science\b/i' => 'exercise science',
            '/\bnutrition\b/i' => 'nutrition',
            '/\bdietetics\b/i' => 'dietetics',
            '/\bfood science\b/i' => 'food science',
            '/\bpharmacy\b/i' => 'pharmacy',
            '/\bnursing\b/i' => 'nursing',
            '/\bmidwifery\b/i' => 'midwifery',
            '/\bphysiotherapy\b/i' => 'physiotherapy',
            '/\boccupational therapy\b/i' => 'occupational therapy',
            '/\bspeech therapy\b/i' => 'speech therapy',
            '/\bradiography\b/i' => 'radiography',
            '/\bmedical laboratory\b/i' => 'medical laboratory',
            '/\bdentistry\b/i' => 'dentistry',
            '/\bveterinary medicine\b/i' => 'veterinary medicine',
            '/\bpublic health\b/i' => 'public health',
            '/\bepidemiology\b/i' => 'epidemiology',
            '/\bhealth administration\b/i' => 'health administration',
            '/\bhealth economics\b/i' => 'health economics',
            '/\bglobal health\b/i' => 'global health',
            '/\bmaternal health\b/i' => 'maternal health',
            '/\bchild health\b/i' => 'child health',
            '/\bmental health\b/i' => 'mental health',
            '/\bsubstance abuse\b/i' => 'substance abuse',
            '/\bhealth promotion\b/i' => 'health promotion',
            '/\bhealth education\b/i' => 'health education',
            '/\bcommunity health\b/i' => 'community health',
            '/\benvironmental health\b/i' => 'environmental health',
            '/\boccupational health\b/i' => 'occupational health',
            '/\bindustrial hygiene\b/i' => 'industrial hygiene',
            '/\btoxicology\b/i' => 'toxicology',
            '/\bhealth informatics\b/i' => 'health informatics',
            '/\bbiostatistics\b/i' => 'biostatistics',
            '/\bhealth data science\b/i' => 'health data science',
            '/\bprecision medicine\b/i' => 'precision medicine',
            '/\bgenomics\b/i' => 'genomics',
            '/\bproteomics\b/i' => 'proteomics',
            '/\bbioinformatics\b/i' => 'bioinformatics',
            '/\bsystems biology\b/i' => 'systems biology',
            '/\bsynthetic biology\b/i' => 'synthetic biology',
            '/\bcomputational biology\b/i' => 'computational biology',
            '/\bbiophysics\b/i' => 'biophysics',
            '/\bbiomechanics\b/i' => 'biomechanics',
            '/\bbiomaterials\b/i' => 'biomaterials',
            '/\btissue engineering\b/i' => 'tissue engineering',
            '/\bregenerative medicine\b/i' => 'regenerative medicine',
            '/\bstem cell research\b/i' => 'stem cell research',
            '/\bgene therapy\b/i' => 'gene therapy',
            '/\bpersonalized medicine\b/i' => 'personalized medicine',
            '/\btelemedicine\b/i' => 'telemedicine',
            '/\bdigital health\b/i' => 'digital health',
            '/\bmhealth\b/i' => 'mhealth',
            '/\behealth\b/i' => 'ehealth',
            '/\bhealth technology\b/i' => 'health technology',
            '/\bmedical devices\b/i' => 'medical devices',
            '/\bmedical imaging\b/i' => 'medical imaging',
            '/\bdiagnostic imaging\b/i' => 'diagnostic imaging',
            '/\bmedical physics\b/i' => 'medical physics',
            '/\bnuclear medicine\b/i' => 'nuclear medicine',
            '/\bradiation oncology\b/i' => 'radiation oncology',
            '/\bmedical oncology\b/i' => 'medical oncology',
            '/\bsurgical oncology\b/i' => 'surgical oncology',
            '/\bpalliative care\b/i' => 'palliative care',
            '/\bhospice care\b/i' => 'hospice care',
            '/\bgeriatrics\b/i' => 'geriatrics',
            '/\bpediatrics\b/i' => 'pediatrics',
            '/\bneonatology\b/i' => 'neonatology',
            '/\bobstetrics\b/i' => 'obstetrics',
            '/\bgynecology\b/i' => 'gynecology',
            '/\bundertility\b/i' => 'infertility',
            '/\breproductive health\b/i' => 'reproductive health',
            '/\bsexual health\b/i' => 'sexual health',
            '/\bfamily planning\b/i' => 'family planning',
            '/\bmaternal and child health\b/i' => 'maternal and child health',
            '/\bnutrition and dietetics\b/i' => 'nutrition and dietetics',
            '/\bfood security\b/i' => 'food security',
            '/\bfood safety\b/i' => 'food safety',
            '/\bagricultural engineering\b/i' => 'agricultural engineering',
            '/\bagronomy\b/i' => 'agronomy',
            '/\bhorticulture\b/i' => 'horticulture',
            '/\bsoil science\b/i' => 'soil science',
            '/\bplant science\b/i' => 'plant science',
            '/\banimal science\b/i' => 'animal science',
            '/\bveterinary science\b/i' => 'veterinary science',
            '/\baquaculture\b/i' => 'aquaculture',
            '/\bfisheries\b/i' => 'fisheries',
            '/\bforestry\b/i' => 'forestry',
            '/\bwildlife management\b/i' => 'wildlife management',
            '/\bconservation biology\b/i' => 'conservation biology',
            '/\becology\b/i' => 'ecology',
            '/\bmarine biology\b/i' => 'marine biology',
            '/\boceanography\b/i' => 'oceanography',
            '/\blimnology\b/i' => 'limnology',
            '/\bhydrology\b/i' => 'hydrology',
            '/\bmeteorology\b/i' => 'meteorology',
            '/\bclimatology\b/i' => 'climatology',
            '/\batmospheric science\b/i' => 'atmospheric science',
            '/\bgeology\b/i' => 'geology',
            '/\bgeophysics\b/i' => 'geophysics',
            '/\bgeochemistry\b/i' => 'geochemistry',
            '/\bgeodesy\b/i' => 'geodesy',
            '/\bmineralogy\b/i' => 'mineralogy',
            '/\bpetrology\b/i' => 'petrology',
            '/\bsedimentology\b/i' => 'sedimentology',
            '/\bstratigraphy\b/i' => 'stratigraphy',
            '/\bpaleontology\b/i' => 'paleontology',
            '/\bplanetary science\b/i' => 'planetary science',
            '/\bastronomy\b/i' => 'astronomy',
            '/\bastrophysics\b/i' => 'astrophysics',
            '/\bcosmology\b/i' => 'cosmology',
            '/\bspace science\b/i' => 'space science',
            '/\baerospace engineering\b/i' => 'aerospace engineering',
            '/\baviation\b/i' => 'aviation',
            '/\baeronautics\b/i' => 'aeronautics',
            '/\bastronautics\b/i' => 'astronautics',
        ];

        return preg_replace(array_keys($typos), array_values($typos), $queryLower);
    }
}
