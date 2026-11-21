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

        $oppText = strtolower(($opportunity->title ?? '') . ' ' . ($opportunity->description ?? '') . ' ' . ($opportunity->tags ? json_encode($opportunity->tags) : ''));
        $matchedSkillsList = [];

        if (count($userSkills) > 0) {
            foreach ($userSkills as $skill) {
                if (preg_match('/\b' . preg_quote($skill, '/') . '\b/i', $oppText)) {
                    $matchedSkillsList[] = $skill;
                }
            }

            if (count($matchedSkillsList) > 0) {
                $ratio = min(count($matchedSkillsList) / max(1, count($userSkills)), 1.0);
                $scores['skills_score'] = 20 * $ratio;
            }
        } else {
            if ($scores['field_score'] > 0) {
                $scores['skills_score'] = 10;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | PREFERENCES & CAREER INTERESTS 15%
        |--------------------------------------------------------------------------
        */
        $prefScore = 0;
        // 1. Preferred Opportunity Types
        $prefTypes = $profile->preferred_opportunity_types ?? $profile->interests ?? [];
        if (!empty($prefTypes) && $opportunity->category) {
            $catName = strtolower($opportunity->category->name);
            foreach ($prefTypes as $pt) {
                if (str_contains($catName, strtolower(rtrim($pt, 's')))) {
                    $prefScore += 6;
                    break;
                }
            }
        }

        // 2. Career Interests & Interest Tags
        $interests = array_merge($profile->career_interests ?? [], $profile->interest_tags ?? []);
        $matchedCareer = null;
        if (!empty($interests)) {
            foreach ($interests as $interest) {
                $intLower = strtolower($interest);
                if (str_contains($oppText, $intLower)) {
                    $prefScore += 5;
                    $matchedCareer = $interest;
                    break;
                }
            }
        }

        // 3. Work Arrangement (Remote / Onsite / Hybrid)
        if ($profile->work_arrangement && $opportunity->location_type) {
            if (str_contains(strtolower($profile->work_arrangement), strtolower($opportunity->location_type)) ||
                str_contains(strtolower($profile->work_arrangement), 'any')) {
                $prefScore += 4;
            }
        }

        $scores['other_score'] = min(15, $prefScore);

        /*
        |--------------------------------------------------------------------------
        | FINAL SCORE & MATCH REASON
        |--------------------------------------------------------------------------
        */
        $scores['match_score'] = min(100, (int) round(array_sum([
            $scores['preferred_country_score'],
            $scores['field_score'],
            $scores['degree_score'],
            $scores['gpa_score'],
            $scores['skills_score'],
            $scores['other_score'],
        ])));

        // Formulate a crisp, descriptive match reason
        if (!empty($matchedSkillsList)) {
            $names = array_map('ucwords', array_slice($matchedSkillsList, 0, 3));
            $scores['reason'] = 'Strong skills match: ' . implode(' · ', $names);
        } elseif ($scores['field_score'] >= 20) {
            $scores['reason'] = 'Education match: ' . ($profile->degree ?: "Degree") . ' in ' . ($profile->field_of_study ?: 'your field');
        } elseif ($matchedCareer) {
            $scores['reason'] = 'Matches career interest in ' . $matchedCareer;
        } elseif ($scores['preferred_country_score'] > 0) {
            $scores['reason'] = 'Location match for ' . ($opportunity->country->name ?? 'selected region');
        } else {
            $scores['reason'] = 'Matched based on your academic and career profile';
        }

        return $scores;
    }
}