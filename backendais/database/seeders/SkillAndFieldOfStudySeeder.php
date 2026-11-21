<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Skill;
use App\Models\FieldOfStudy;

class SkillAndFieldOfStudySeeder extends Seeder
{
    public function run(): void
    {
        // 1. Comprehensive Canonical Skills Catalog
        $skills = [
            ['name' => 'JavaScript', 'category' => 'Web Development'],
            ['name' => 'TypeScript', 'category' => 'Web Development'],
            ['name' => 'React', 'category' => 'Frontend'],
            ['name' => 'React Native', 'category' => 'Mobile'],
            ['name' => 'Node.js', 'category' => 'Backend'],
            ['name' => 'Laravel', 'category' => 'Backend'],
            ['name' => 'Python', 'category' => 'Programming'],
            ['name' => 'PHP', 'category' => 'Backend'],
            ['name' => 'SQL', 'category' => 'Database'],
            ['name' => 'PostgreSQL', 'category' => 'Database'],
            ['name' => 'MongoDB', 'category' => 'Database'],
            ['name' => 'Git', 'category' => 'Tools & DevOps'],
            ['name' => 'REST APIs', 'category' => 'Backend'],
            ['name' => 'Machine Learning', 'category' => 'AI / Data Science'],
            ['name' => 'UI/UX Design', 'category' => 'Design'],
            ['name' => 'Data Analysis', 'category' => 'AI / Data Science'],
            ['name' => 'Docker', 'category' => 'DevOps'],
            ['name' => 'Kubernetes', 'category' => 'DevOps'],
            ['name' => 'Tailwind CSS', 'category' => 'Frontend'],
            ['name' => 'Vue.js', 'category' => 'Frontend'],
            ['name' => 'Next.js', 'category' => 'Frontend'],
            ['name' => 'AWS', 'category' => 'Cloud'],
            ['name' => 'Flutter', 'category' => 'Mobile'],
            ['name' => 'Cybersecurity', 'category' => 'Security'],
            ['name' => 'DevOps', 'category' => 'DevOps'],
            ['name' => 'Linux', 'category' => 'Systems'],
            ['name' => 'C++', 'category' => 'Programming'],
            ['name' => 'Java', 'category' => 'Programming'],
            ['name' => 'Go', 'category' => 'Backend'],
            ['name' => 'GraphQL', 'category' => 'Backend'],
        ];

        foreach ($skills as $skill) {
            Skill::firstOrCreate(
                ['name' => $skill['name']],
                [
                    'category' => $skill['category'],
                    'is_active' => true,
                ]
            );
        }

        // 2. Comprehensive Fields of Study Catalog
        $fields = [
            ['name' => 'Computer Science', 'category' => 'Technology'],
            ['name' => 'Software Engineering', 'category' => 'Technology'],
            ['name' => 'Information Technology', 'category' => 'Technology'],
            ['name' => 'Data Science & Artificial Intelligence', 'category' => 'Technology'],
            ['name' => 'Electrical & Computer Engineering', 'category' => 'Engineering'],
            ['name' => 'Mechanical Engineering', 'category' => 'Engineering'],
            ['name' => 'Civil Engineering', 'category' => 'Engineering'],
            ['name' => 'Biomedical Engineering', 'category' => 'Engineering'],
            ['name' => 'Medicine & Health Sciences', 'category' => 'Health & Medicine'],
            ['name' => 'Public Health & Epidemiology', 'category' => 'Health & Medicine'],
            ['name' => 'Pharmacy & Pharmacology', 'category' => 'Health & Medicine'],
            ['name' => 'Business Administration & Management', 'category' => 'Business & Management'],
            ['name' => 'Economics & Development Studies', 'category' => 'Social Sciences'],
            ['name' => 'Finance & Accounting', 'category' => 'Business & Management'],
            ['name' => 'Law & Human Rights', 'category' => 'Law & Policy'],
            ['name' => 'International Relations & Diplomacy', 'category' => 'Social Sciences'],
            ['name' => 'Agriculture & Food Security', 'category' => 'Agriculture & Environment'],
            ['name' => 'Environmental Science & Climate Change', 'category' => 'Agriculture & Environment'],
            ['name' => 'Biotechnology & Molecular Biology', 'category' => 'Natural Sciences'],
            ['name' => 'Architecture & Urban Planning', 'category' => 'Architecture & Design'],
            ['name' => 'Mathematics & Statistics', 'category' => 'Natural Sciences'],
            ['name' => 'Physics & Applied Sciences', 'category' => 'Natural Sciences'],
        ];

        foreach ($fields as $field) {
            FieldOfStudy::firstOrCreate(
                ['name' => $field['name']],
                [
                    'category' => $field['category'],
                ]
            );
        }
    }
}
