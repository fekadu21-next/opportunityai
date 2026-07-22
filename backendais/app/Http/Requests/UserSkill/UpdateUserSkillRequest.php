<?php
namespace App\Http\Requests\UserSkill;
use Illuminate\Foundation\Http\FormRequest;

class UpdateUserSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'proficiency_level' => ['nullable', 'string', 'max:255'],
            'years_of_experience' => ['nullable', 'numeric', 'min:0', 'max:50'],
        ];
    }
}
