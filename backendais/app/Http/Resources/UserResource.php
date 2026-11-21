<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'email_verified' => !is_null($this->email_verified_at),
            'email_verified_at' => $this->email_verified_at,
            'role' => $this->whenLoaded('role', function () {
                return [
                    'id' => $this->role->id,
                    'name' => $this->role->name,
                ];
            }),
            'profile' => $this->whenLoaded('profile'),
            'userSkills' => $this->whenLoaded('userSkills', function () {
                return $this->userSkills->map(function ($us) {
                    return [
                        'id' => $us->id,
                        'skill' => $us->skill ? [
                            'id' => $us->skill->id,
                            'name' => $us->skill->name,
                        ] : null,
                        'proficiency_level' => $us->proficiency_level,
                    ];
                });
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
