<?php
namespace App\Http\Requests\Profile;
use Illuminate\Foundation\Http\FormRequest;
class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
    public function rules(): array
    {
        return [
            'country_id' => ['nullable', 'exists:countries,id'],
            'university' => ['nullable', 'string', 'max:255'],
            'degree' => ['nullable', 'string', 'max:255'],
            'field_of_study' => ['nullable', 'string', 'max:255'],
            'field_of_study_id' => ['nullable', 'exists:field_of_studies,id'],
            'gpa' => ['nullable', 'numeric', 'min:0', 'max:4.0'],
            'graduation_year' => ['nullable', 'integer', 'min:1900', 'max:' . (date('Y') + 10)],
            'english_level' => ['nullable', 'string', 'in:Beginner,Intermediate,Advanced,Fluent,Native'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'profile_photo' => ['nullable', 'string'],
            'interests' => ['nullable', 'array'],
            'interests.*' => ['string'],
            'years_of_experience' => ['nullable', 'integer', 'min:0'],
            'certifications' => ['nullable', 'array'],
            'certifications.*' => ['string'],
            'portfolio_urls' => ['nullable', 'array'],
            'portfolio_urls.*' => ['string'],
        ];
    }
}
