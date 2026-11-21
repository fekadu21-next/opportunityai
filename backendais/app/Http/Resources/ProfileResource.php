<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user' => new UserResource($this->whenLoaded('user')),
            'country' => new CountryResource($this->whenLoaded('country')),
            'country_id' => $this->country_id,
            'university' => $this->university,
            'degree' => $this->degree,
            'field_of_study' => $this->field_of_study,
            'field_of_study_id' => $this->field_of_study_id,
            'field_of_study_detail' => $this->fieldOfStudy ? [
                'id' => $this->fieldOfStudy->id,
                'name' => $this->fieldOfStudy->name,
                'category' => $this->fieldOfStudy->category,
            ] : null,
            'current_status' => $this->current_status,
            'gpa' => $this->gpa,
            'graduation_year' => $this->graduation_year,
            'english_level' => $this->english_level,
            'bio' => $this->bio,
            'interests' => $this->interests,
            'skill_level' => $this->skill_level,
            'career_interests' => $this->career_interests,
            'interest_tags' => $this->interest_tags,
            'preferred_opportunity_types' => $this->preferred_opportunity_types,
            'work_arrangement' => $this->work_arrangement,
            'preferred_regions' => $this->preferred_regions,
            'funding_preference' => $this->funding_preference,
            'experience_level' => $this->experience_level,
            'start_timeline' => $this->start_timeline,
            'weekly_hours' => $this->weekly_hours,
            'onboarding_completed' => (bool)$this->onboarding_completed,
            'years_of_experience' => $this->years_of_experience,
            'certifications' => $this->certifications,
            'portfolio_urls' => $this->portfolio_urls,
            'preferred_countries' => $this->preferred_countries,
            'profile_photo' => $this->profile_photo,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
