<?php
namespace App\Http\Requests\UserSkill;
use Illuminate\Foundation\Http\FormRequest;

class StoreUserSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'skill_id' => ['required', 'exists:skills,id'],
            'proficiency_level' => ['nullable', 'string', 'max:255'],
            'years_of_experience' => ['nullable', 'numeric', 'min:0', 'max:50'],
        ];
    }
}
