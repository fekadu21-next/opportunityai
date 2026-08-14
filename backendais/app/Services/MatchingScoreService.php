<?php
namespace App\Services;

use App\Models\Profile;
use App\Models\Opportunity;
class MatchingScoreService
{
    public function calculate(Profile $profile, Opportunity $opportunity)
    {
        $scores = [
            'preferred_country_score' => 0,
            'field_score' => 0,
            'degree_score' => 0,
            'gpa_score' => 0,
            'skills_score' => 0,
            'other_score' => 0,
        ];
        /*
        |--------------------------------------------------------------------------
        | COUNTRY MATCH 15%
        |--------------------------------------------------------------------------
        */
        if ($profile->preferred_countries && $opportunity->country) {
            foreach ($profile->preferred_countries as $country) {
                if (strtolower($country->name) == strtolower($opportunity->country->name)) {
                    $scores['preferred_country_score'] = 15;
                    break;
                }
            }
        }
        /*
        |--------------------------------------------------------------------------
        | FIELD MATCH 25%
        |--------------------------------------------------------------------------
        */
        if ($profile->field_of_study && $opportunity->study_field) {
            $profField = strtolower(trim($profile->field_of_study));
            $oppField = strtolower(trim($opportunity->study_field));

            // Tokenize and check for intersection for robust matching
            $profTokens = explode(' ', $profField);
            $matchFound = false;
            foreach ($profTokens as $token) {
                if (strlen($token) > 3 && str_contains($oppField, $token)) {
                    $matchFound = true;
                    break;
                }
            }

            if ($matchFound || str_contains($oppField, $profField) || str_contains($profField, $oppField)) {
                $scores['field_score'] = 25;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | DEGREE MATCH 15%
        |--------------------------------------------------------------------------
        */
        if ($profile->degree && $opportunity->degree) {
            $profDegree = strtolower(trim($profile->degree));
            $oppDegree = strtolower(trim($opportunity->degree));

            $bachelorSynonyms = ['bachelor', 'bsc', 'b.sc', 'ba', 'b.a', 'undergrad'];
            $masterSynonyms = ['master', 'msc', 'm.sc', 'ma', 'm.a', 'graduate', 'ms'];
            $phdSynonyms = ['phd', 'ph.d', 'doctorate', 'doctoral'];

            $isMatch = false;

            if ($profDegree === $oppDegree || str_contains($oppDegree, $profDegree) || str_contains($profDegree, $oppDegree)) {
                $isMatch = true;
            } else {
                $checkSynonyms = function ($synonyms) use ($profDegree, $oppDegree) {
                    $hasProf = false;
                    $hasOpp = false;
                    foreach ($synonyms as $syn) {
                        if (str_contains($profDegree, $syn)) $hasProf = true;
                        if (str_contains($oppDegree, $syn)) $hasOpp = true;
                    }
                    return $hasProf && $hasOpp;
                };

                if ($checkSynonyms($bachelorSynonyms) || $checkSynonyms($masterSynonyms) || $checkSynonyms($phdSynonyms)) {
                    $isMatch = true;
                }
            }

            if ($isMatch) {
                $scores['degree_score'] = 15;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | GPA MATCH 10%
        |--------------------------------------------------------------------------
        */
        if ($profile->gpa >= 3.0) {
            $scores['gpa_score'] = 10;
        }

        /*
        |--------------------------------------------------------------------------
        | SKILLS MATCH 20%
        |--------------------------------------------------------------------------
        */
        // Retrieve user skills properly from relations
        $userSkills = [];
        if ($profile->user && $profile->user->userSkills) {
            foreach ($profile->user->userSkills as $userSkill) {
                if ($userSkill->skill) {
                    $userSkills[] = strtolower(trim($userSkill->skill->name));
                }
            }
        }

        if (count($userSkills) > 0) {
            $oppText = strtolower(($opportunity->title ?? '') . ' ' . ($opportunity->description ?? '') . ' ' . ($opportunity->tags ? json_encode($opportunity->tags) : ''));
            $matchedSkillsCount = 0;

            foreach ($userSkills as $skill) {
                // simple word boundary match
                if (preg_match('/\b' . preg_quote($skill, '/') . '\b/i', $oppText)) {
                    $matchedSkillsCount++;
                }
            }

            if ($matchedSkillsCount > 0) {
                // Max 20 points, proportional to skills matched
                $ratio = min($matchedSkillsCount / max(1, count($userSkills)), 1.0);
                $scores['skills_score'] = 20 * $ratio;
            }
        } else {
            // If user has no skills listed, we don't penalize completely, give a baseline if field matches
            if ($scores['field_score'] > 0) {
                $scores['skills_score'] = 10;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | FINAL SCORE
        |--------------------------------------------------------------------------
        */
        $scores['match_score'] = array_sum($scores);

        return $scores;
    }
}