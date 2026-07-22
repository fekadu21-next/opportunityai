<?php
namespace App\Http\Requests\Skill;
use Illuminate\Foundation\Http\FormRequest;
class UpdateSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', 'unique:skills,name,' . $this->route('skill')->id],
            'category' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ];
    }
}
