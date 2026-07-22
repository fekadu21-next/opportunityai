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
            'university' => $this->university,
            'degree' => $this->degree,
            'field_of_study' => $this->field_of_study,
            'gpa' => $this->gpa,
            'graduation_year' => $this->graduation_year,
            'english_level' => $this->english_level,
            'bio' => $this->bio,
            'interests' => $this->interests,
            'profile_photo' => $this->profile_photo,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
