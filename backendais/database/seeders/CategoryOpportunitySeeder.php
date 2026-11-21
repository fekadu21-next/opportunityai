<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Country;
use App\Models\Organization;
use App\Models\Opportunity;
use Carbon\Carbon;

class CategoryOpportunitySeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure categories exist
        $trainingCat = Category::firstOrCreate(
            ['slug' => 'training'],
            [
                'name' => 'Training',
                'description' => 'Professional training programs, skill bootcamps, and certification courses',
                'is_active' => true,
            ]
        );

        $competitionCat = Category::firstOrCreate(
            ['slug' => 'competition'],
            [
                'name' => 'Competition',
                'description' => 'Innovation competitions, student challenges, hackathons, and awards',
                'is_active' => true,
            ]
        );

        // Fetch countries
        $ethiopia = Country::where('name', 'Ethiopia')->first();
        $us = Country::where('name', 'United States')->first();
        $germany = Country::where('name', 'Germany')->first();
        $switzerland = Country::where('name', 'Switzerland')->first() ?? Country::first();

        // Helper to get or create org
        $getOrg = fn(string $name, string $type = 'Company') => Organization::firstOrCreate(
            ['name' => $name],
            ['type' => in_array($type, ['Company', 'University', 'NGO', 'Government']) ? $type : 'Company', 'verified' => true]
        );

        $seedOpps = [
            // ==========================================
            // 1. NATIONAL TRAINING PROGRAMS (ETHIOPIA)
            // ==========================================
            [
                'category_id' => $trainingCat->id,
                'country_id' => $ethiopia?->id,
                'organization_id' => $getOrg('Ethiopian Artificial Intelligence Institute (EAII)', 'Government')->id,
                'title' => 'EAII Advanced Artificial Intelligence & Robotics Fellowship',
                'description' => "The Ethiopian Artificial Intelligence Institute invites promising software engineers and computer science graduates for an intensive 6-month hands-on national training fellowship in deep learning, computer vision, and robotic process automation. Trainees work on live national digital infrastructure projects.",
                'requirements' => "Bachelor's degree or final year student in Computer Science, Software Engineering, or Electrical Engineering. Proficiency in Python and foundational linear algebra.",
                'funding' => 'Fully Funded + Monthly Living Stipend (12,000 ETB)',
                'deadline' => Carbon::now()->addMonths(3)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(3)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://ai.gov.et',
                'source_url' => 'https://ai.gov.et/fellowship-2026',
                'apply_url' => 'https://ai.gov.et/apply',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Bachelor',
                'study_field' => 'Computer Science',
                'location_type' => 'onsite',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 95,
                'verification_status' => 'verified',
                'tags' => ['training', 'ai', 'robotics', 'national', 'ethiopia', 'fully funded'],
            ],
            [
                'category_id' => $trainingCat->id,
                'country_id' => $ethiopia?->id,
                'organization_id' => $getOrg('ALX Ethiopia & Mastercard Foundation', 'NGO')->id,
                'title' => 'ALX Cloud Computing & DevOps Training Accelerator',
                'description' => "A rigorous 9-month project-based national training program covering AWS cloud infrastructure, Kubernetes, CI/CD pipelines, and enterprise systems architecture. Sponsored by the Mastercard Foundation for young Ethiopian innovators.",
                'requirements' => "High school completion or university student/graduate. Access to a laptop and consistent internet connection. Minimum 20 hours/week commitment.",
                'funding' => '100% Scholarship (Zero Tuition Fees)',
                'deadline' => Carbon::now()->addMonths(2)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(2)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://alxethiopia.com',
                'source_url' => 'https://alxethiopia.com/cloud-accelerator',
                'apply_url' => 'https://alxethiopia.com/apply',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Bachelor',
                'study_field' => 'Information Technology',
                'location_type' => 'hybrid',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 96,
                'verification_status' => 'verified',
                'tags' => ['training', 'cloud', 'devops', 'national', 'ethiopia'],
            ],
            [
                'category_id' => $trainingCat->id,
                'country_id' => $ethiopia?->id,
                'organization_id' => $getOrg('Ministry of Innovation & Technology (MInT)', 'Government')->id,
                'title' => 'National Cyber Security & Ethical Hacking Bootcamp',
                'description' => "Comprehensive cybersecurity workforce training sponsored by MInT in partnership with INSA. Covers network penetration testing, threat hunting, and security auditing for critical national infrastructure.",
                'requirements' => "Basic understanding of networking protocols, Linux command line, and programming basics. Open to Ethiopian nationals.",
                'funding' => 'Fully Funded by Ministry of Innovation',
                'deadline' => Carbon::now()->addMonths(4)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(4)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://mint.gov.et',
                'source_url' => 'https://mint.gov.et/cyber-bootcamp',
                'apply_url' => 'https://mint.gov.et/apply-bootcamp',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Bachelor',
                'study_field' => 'Cybersecurity',
                'location_type' => 'onsite',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 94,
                'verification_status' => 'verified',
                'tags' => ['training', 'cybersecurity', 'national', 'ethiopia'],
            ],

            // ==========================================
            // 2. INTERNATIONAL TRAINING PROGRAMS
            // ==========================================
            [
                'category_id' => $trainingCat->id,
                'country_id' => $switzerland?->id,
                'organization_id' => $getOrg('CERN European Organization for Nuclear Research', 'Research')->id,
                'title' => 'CERN Summer Student Research & Engineering Training',
                'description' => "Attend lectures by global physics and computing leaders, collaborate on multinational engineering teams, and gain hands-on training with large-scale computing clusters and detector hardware at CERN in Geneva.",
                'requirements' => "Undergraduate or Master's students in Physics, Computing, Electrical Engineering, or Mathematics who have completed at least 3 years of university studies.",
                'funding' => 'Fully Funded: CHF 90/day living allowance + Travel + Health Insurance',
                'deadline' => Carbon::now()->addMonths(5)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(5)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://careers.cern',
                'source_url' => 'https://careers.cern/summer-student-programme',
                'apply_url' => 'https://careers.cern/apply-summer',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Master',
                'study_field' => 'Engineering',
                'location_type' => 'onsite',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 98,
                'verification_status' => 'verified',
                'tags' => ['training', 'physics', 'engineering', 'international', 'switzerland'],
            ],
            [
                'category_id' => $trainingCat->id,
                'country_id' => $us?->id,
                'organization_id' => $getOrg('Amazon Web Services (AWS)', 'Company')->id,
                'title' => 'AWS AI & Machine Learning Global Mentorship & Training Cohort',
                'description' => "Virtual 16-week international training program providing in-depth curriculum on generative AI, model fine-tuning, and scalable inference architecture on AWS SageMaker. Includes free AWS certification exam vouchers.",
                'requirements' => "Basic coding experience in Python. Open to applicants worldwide, including emerging African markets.",
                'funding' => 'Free Tuition + $1,000 AWS Cloud Credits + Free Certification Exam',
                'deadline' => Carbon::now()->addMonths(3)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(3)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://aws.amazon.com/training',
                'source_url' => 'https://aws.amazon.com/training/cohort-2026',
                'apply_url' => 'https://aws.amazon.com/training/register',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Bachelor',
                'study_field' => 'Computer Science',
                'location_type' => 'remote',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 97,
                'verification_status' => 'verified',
                'tags' => ['training', 'aws', 'cloud', 'international', 'remote'],
            ],
            [
                'category_id' => $trainingCat->id,
                'country_id' => $germany?->id,
                'organization_id' => $getOrg('Fraunhofer Institute & DAAD', 'Research')->id,
                'title' => 'Fraunhofer Applied Clean Energy & Smart Grid Training Specialization',
                'description' => "Intensive 4-month international hybrid training track focusing on renewable energy integration, energy storage technologies, and smart metering systems.",
                'requirements' => "Engineering, Physics, or Environmental Science students and recent graduates with strong academic standing.",
                'funding' => 'Fully Funded + Travel Grant + €1,200 Monthly Stipend',
                'deadline' => Carbon::now()->addMonths(4)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(4)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://fraunhofer.de',
                'source_url' => 'https://fraunhofer.de/energy-training-2026',
                'apply_url' => 'https://fraunhofer.de/apply-training',
                'status' => 'active',
                'opportunity_type' => 'training',
                'study_level' => 'Master',
                'study_field' => 'Engineering',
                'location_type' => 'hybrid',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 96,
                'verification_status' => 'verified',
                'tags' => ['training', 'energy', 'engineering', 'germany', 'international'],
            ],

            // ==========================================
            // 3. NATIONAL COMPETITIONS (ETHIOPIA)
            // ==========================================
            [
                'category_id' => $competitionCat->id,
                'country_id' => $ethiopia?->id,
                'organization_id' => $getOrg('Ethio Telecom & Ministry of Innovation', 'Corporation')->id,
                'title' => 'Ethio Telecom National Youth Digital Innovation Hackathon 2026',
                'description' => "Annual national hackathon calling on young Ethiopian developers, data scientists, and UI designers to build game-changing digital solutions in telecommunications, fintech, and digital health using Telebirr APIs.",
                'requirements' => "Teams of 2 to 4 Ethiopian citizens or residents aged 18-35. Valid prototype or functional proof-of-concept required at stage 2.",
                'funding' => 'Prize Pool: 1,000,000 ETB (1st: 500,000 ETB, 2nd: 300,000 ETB, 3rd: 200,000 ETB) + Incubation',
                'deadline' => Carbon::now()->addMonths(2)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(2)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://ethiotelecom.et',
                'source_url' => 'https://ethiotelecom.et/hackathon-2026',
                'apply_url' => 'https://ethiotelecom.et/hackathon-register',
                'status' => 'active',
                'opportunity_type' => 'competition',
                'study_level' => 'Bachelor',
                'study_field' => 'Computer Science',
                'location_type' => 'hybrid',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 97,
                'verification_status' => 'verified',
                'tags' => ['competition', 'hackathon', 'fintech', 'national', 'ethiopia', 'cash prize'],
            ],
            [
                'category_id' => $competitionCat->id,
                'country_id' => $ethiopia?->id,
                'organization_id' => $getOrg('Addis Ababa University & Addis Chamber', 'Academic')->id,
                'title' => 'National University AgriTech & Supply Chain Innovation Challenge',
                'description' => "A country-wide competition aimed at transforming Ethiopian agriculture and food distribution through IoT sensors, climate forecasting software, and mobile logistics platforms.",
                'requirements' => "Enrolled university students or recent graduates (within 2 years) from any accredited Ethiopian university.",
                'funding' => 'Grand Prize: 400,000 ETB Seed Grant + 1-Year Mentorship & Co-working Space',
                'deadline' => Carbon::now()->addMonths(3)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(3)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://aau.edu.et',
                'source_url' => 'https://aau.edu.et/agritech-challenge-2026',
                'apply_url' => 'https://aau.edu.et/agritech/register',
                'status' => 'active',
                'opportunity_type' => 'competition',
                'study_level' => 'Bachelor',
                'study_field' => 'Agriculture',
                'location_type' => 'onsite',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 95,
                'verification_status' => 'verified',
                'tags' => ['competition', 'agritech', 'national', 'ethiopia'],
            ],

            // ==========================================
            // 4. INTERNATIONAL COMPETITIONS
            // ==========================================
            [
                'category_id' => $competitionCat->id,
                'country_id' => $us?->id,
                'organization_id' => $getOrg('Microsoft Corporation', 'Company')->id,
                'title' => 'Microsoft Imagine Cup Global Student Technology Challenge 2026',
                'description' => "The premier global competition for student technologists. Build an innovative startup software project using Microsoft Azure and AI. Finalists pitch to tech visionaries on the global stage.",
                'requirements' => "Students 16+ enrolled in accredited educational institutions worldwide. Teams of 1-4 members.",
                'funding' => '$100,000 USD Grand Prize + Mentorship with Microsoft Chairman & CEO',
                'deadline' => Carbon::now()->addMonths(4)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(4)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://imaginecup.microsoft.com',
                'source_url' => 'https://imaginecup.microsoft.com/en-us/competition/2026',
                'apply_url' => 'https://imaginecup.microsoft.com/register',
                'status' => 'active',
                'opportunity_type' => 'competition',
                'study_level' => 'Bachelor',
                'study_field' => 'Computer Science',
                'location_type' => 'remote',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 99,
                'verification_status' => 'verified',
                'tags' => ['competition', 'hackathon', 'microsoft', 'international', 'cash prize'],
            ],
            [
                'category_id' => $competitionCat->id,
                'country_id' => null, // Worldwide
                'organization_id' => $getOrg('NASA & Space Apps Global', 'Government')->id,
                'title' => 'NASA Space Apps International Hackathon 2026',
                'description' => "The world's largest annual global hackathon. Over 48 hours, participants tackle real-world challenges on Earth and in space using NASA's open-source satellite data and imagery.",
                'requirements' => "Open to coders, scientists, designers, storytellers, makers, and innovators of all skill levels worldwide.",
                'funding' => 'Global NASA Award Badges + Invitation to NASA Rocket Launch in Florida',
                'deadline' => Carbon::now()->addMonths(5)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(5)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://spaceappschallenge.org',
                'source_url' => 'https://spaceappschallenge.org/2026',
                'apply_url' => 'https://spaceappschallenge.org/register',
                'status' => 'active',
                'opportunity_type' => 'competition',
                'study_level' => 'Bachelor',
                'study_field' => 'Engineering',
                'location_type' => 'remote',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 98,
                'verification_status' => 'verified',
                'tags' => ['competition', 'nasa', 'hackathon', 'space', 'international'],
            ],
            [
                'category_id' => $competitionCat->id,
                'country_id' => $germany?->id,
                'organization_id' => $getOrg('International Algorithmic & AI Challenge Federation', 'Academic')->id,
                'title' => 'European Student Algorithmic & Competitive Programming Cup',
                'description' => "Global online algorithmic challenge testing advanced data structures, dynamic programming, and computational geometry under strict runtime constraints.",
                'requirements' => "Enrolled university students or early career developers under 28 years old worldwide.",
                'funding' => '€30,000 Cash Pool + Direct Interview Referrals to Top Tech Labs',
                'deadline' => Carbon::now()->addMonths(3)->toDateString(),
                'deadline_raw' => Carbon::now()->addMonths(3)->format('F d, Y'),
                'deadline_status' => 'active',
                'official_url' => 'https://algorithmiccup.org',
                'source_url' => 'https://algorithmiccup.org/2026',
                'apply_url' => 'https://algorithmiccup.org/register',
                'status' => 'active',
                'opportunity_type' => 'competition',
                'study_level' => 'Bachelor',
                'study_field' => 'Computer Science',
                'location_type' => 'remote',
                'ethiopian_eligibility' => 'eligible',
                'trust_score' => 96,
                'verification_status' => 'verified',
                'tags' => ['competition', 'algorithms', 'programming', 'international'],
            ],
        ];

        foreach ($seedOpps as $opp) {
            Opportunity::updateOrCreate(
                [
                    'title' => $opp['title'],
                    'category_id' => $opp['category_id'],
                ],
                $opp
            );
        }
    }
}
