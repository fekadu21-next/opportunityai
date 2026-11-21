import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Search,
  Plus,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Zap,
  Compass,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';

const SUGGESTED_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Node.js',
  'Laravel', 'Python', 'PHP', 'SQL', 'PostgreSQL',
  'MongoDB', 'Git', 'REST APIs', 'Machine Learning', 'UI/UX Design',
  'Data Analysis', 'Docker', 'AWS', 'Tailwind CSS', 'Next.js'
];

const CAREER_PATHS = [
  { id: 'Full-Stack Development', label: 'Full-Stack Development', icon: '💻' },
  { id: 'Frontend Development', label: 'Frontend Development', icon: '🎨' },
  { id: 'Backend Development', label: 'Backend Development', icon: '⚙️' },
  { id: 'Mobile Development', label: 'Mobile Development', icon: '📱' },
  { id: 'AI / Machine Learning', label: 'AI / Machine Learning', icon: '🤖' },
  { id: 'Data Science', label: 'Data Science', icon: '📊' },
  { id: 'Cybersecurity', label: 'Cybersecurity', icon: '🛡️' },
  { id: 'Cloud / DevOps', label: 'Cloud / DevOps', icon: '☁️' },
  { id: 'UI/UX Design', label: 'UI/UX Design', icon: '✨' },
  { id: 'Product Management', label: 'Product Management', icon: '🚀' },
];

const SKILL_LEVELS = [
  {
    id: 'Beginner',
    title: 'Beginner',
    desc: 'Learning the fundamentals, starting tutorials and foundational courses'
  },
  {
    id: 'Intermediate',
    title: 'Intermediate',
    desc: 'Building real projects, comfortable with frameworks and collaboration'
  },
  {
    id: 'Advanced',
    title: 'Advanced',
    desc: 'Confident with complex architectures, production environments and leadership'
  }
];

const EXPLORE_TOPICS = [
  'Web Development',
  'Mobile Apps',
  'Artificial Intelligence',
  'Data Science',
  'Open Source',
  'Research',
  'Entrepreneurship',
  'Cybersecurity',
  'Cloud Computing'
];

const SKILL_CATEGORIES = {
  'All': null,
  'Web & Frontend': ['React', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'Vue', 'HTML/CSS', 'UI/UX Design', 'React Native'],
  'Backend & APIs': ['Node.js', 'Python', 'Laravel', 'PHP', 'SQL', 'PostgreSQL', 'MongoDB', 'REST APIs', 'Java', 'Go', 'Express.js'],
  'Data & AI': ['Python', 'Machine Learning', 'Data Analysis', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Pandas', 'NLP', 'Computer Vision'],
  'DevOps & Cloud': ['Docker', 'AWS', 'Git', 'Kubernetes', 'CI/CD', 'Linux', 'Cloud Computing', 'Azure'],
  'Tools & Core': ['Git', 'Agile / Scrum', 'Problem Solving', 'Data Structures & Algorithms', 'Figma', 'System Design']
};

export const OnboardingSkills = () => {
  const navigate = useNavigate();

  // Skills State
  const [dbSkills, setDbSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState('');
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState('All');

  // Career Interests & Topics State
  const [selectedCareers, setSelectedCareers] = useState(['Full-Stack Development']);
  const [selectedLevel, setSelectedLevel] = useState('Intermediate');
  const [selectedTopics, setSelectedTopics] = useState(['Web Development', 'Artificial Intelligence']);

  // Loading & Submission State
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillsRes, userSkillsRes, profileRes] = await Promise.all([
          api.get('/skills?all=true'),
          api.get('/user-skills').catch(() => ({ data: { data: [] } })),
          api.get('/profile').catch(() => ({ data: { data: null } }))
        ]);

        if (skillsRes.data?.data) {
          setDbSkills(skillsRes.data.data);
        }

        // Preload user's existing skills
        const existingUserSkills = userSkillsRes.data?.data || [];
        if (existingUserSkills.length > 0) {
          setSelectedSkills(existingUserSkills.map((us) => us.skill?.name || us.name));
        } else {
          // Default initial selection
          setSelectedSkills(['JavaScript', 'React', 'Node.js', 'Git']);
        }

        // Preload existing profile career/topic preferences if present
        const p = profileRes.data?.data;
        if (p) {
          if (p.career_interests?.length) setSelectedCareers(p.career_interests);
          if (p.skill_level) setSelectedLevel(p.skill_level);
          if (p.interest_tags?.length) setSelectedTopics(p.interest_tags);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const toggleSkill = (skillName) => {
    setSelectedSkills((prev) =>
      prev.includes(skillName) ? prev.filter((s) => s !== skillName) : [...prev, skillName]
    );
  };

  const handleAddCustomSkill = (e) => {
    e?.preventDefault();
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;

    if (!selectedSkills.includes(trimmed)) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkillInput('');
  };

  const toggleCareer = (careerId) => {
    setSelectedCareers((prev) =>
      prev.includes(careerId) ? prev.filter((c) => c !== careerId) : [...prev, careerId]
    );
  };

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (selectedSkills.length === 0) {
      setError('Please choose at least one skill to continue.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // Sync structured user_skills and career interests via bulk endpoint
      await api.post('/user-skills/bulk', {
        skills: selectedSkills.map((name) => ({ name })),
        proficiency_level: selectedLevel,
        career_interests: selectedCareers,
        interest_tags: selectedTopics,
      });

      navigate('/onboarding/preferences');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save skills and interests.');
    } finally {
      setSaving(false);
    }
  };

  // Base list of available skills combining suggested and database items
  const allMasterSkills = Array.from(
    new Set([
      ...SUGGESTED_SKILLS,
      ...dbSkills.map((s) => s.name),
      'TypeScript', 'Next.js', 'PostgreSQL', 'Docker', 'AWS', 'Tailwind CSS', 'Vue', 'HTML/CSS',
      'Go', 'Java', 'Express.js', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Pandas', 'NLP',
      'Kubernetes', 'CI/CD', 'Linux', 'Azure', 'Agile / Scrum', 'Problem Solving', 'Data Structures & Algorithms',
      'Figma', 'System Design'
    ])
  );

  // Filter skills by category tab and search query
  const availableSkillsFiltered = allMasterSkills.filter((s) => {
    const matchesSearch = s.toLowerCase().includes(skillSearch.toLowerCase());
    if (!matchesSearch) return false;

    if (selectedCategoryTab === 'All') return true;
    const categoryList = SKILL_CATEGORIES[selectedCategoryTab] || [];
    return categoryList.some((c) => c.toLowerCase() === s.toLowerCase());
  });

  // Calculate dynamic profile calibration score
  const calibrationScore = Math.min(
    100,
    Math.round((selectedSkills.length / 8) * 55 + (selectedCareers.length > 0 ? 25 : 0) + (selectedLevel ? 20 : 0))
  );

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading skills catalog</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* FULL-WIDTH HERO STEPPER HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-10 text-white shadow-2xl shadow-slate-950/20 border border-slate-900">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2 max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-300 border border-blue-500/30">
                <Zap className="h-3.5 w-3.5 fill-blue-300" /> Step 2 of 3 · Calibration
              </span>
              <span className="text-xs font-semibold text-slate-400">Profile Onboarding</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Build your calibrated skills profile
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              This is one of the most vital steps in OpportunityAI. Our autonomous vector engine matches your verified technical competencies and career trajectories with strict employer and scholarship eligibility criteria.
            </p>
          </div>

          {/* Stepper Visual Badges */}
          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center bg-white/5 border border-white/10 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner">
            <button
              type="button"
              onClick={() => navigate('/onboarding/profile')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Return to Education Profile"
            >
              <Check className="h-5 w-5 stroke-[3]" />
            </button>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-blue-500" />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-500/40 ring-2 ring-blue-400/50">
              2
            </div>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-slate-700" />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-slate-400">
              3
            </div>
          </div>
        </div>

        {/* Calibration Progress Bar */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-medium">Skill Readiness Index:</span>
            <span className="font-extrabold text-blue-400">{calibrationScore}% Calibrated</span>
          </div>
          <div className="w-full sm:w-80 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${calibrationScore}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-700 border border-red-200 shadow-sm animate-in fade-in">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* FULL-WIDTH 2-COLUMN POWER LAYOUT */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* LEFT COLUMN: LIVE STACK INVENTORY & LEVEL (5 COLS) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-24">
          
          {/* Card 1: Your Selected Skills Inventory */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" /> Your Calibrated Stack
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Live inventory calibrated to your profile</p>
              </div>

              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black transition-all ${
                selectedSkills.length > 0
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {selectedSkills.length} Selected
              </span>
            </div>

            {/* Selected Skills Chips Cloud */}
            {selectedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 max-h-56 overflow-y-auto">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className="rounded-full p-0.5 hover:bg-blue-800 transition-colors cursor-pointer"
                      title={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3 stroke-[3]" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 space-y-1">
                <p className="font-bold text-slate-600">No skills selected yet</p>
                <p>Pick recommended skills from the catalog on the right or type a custom tool below.</p>
              </div>
            )}

            {/* Add Custom Tool Input */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-bold text-slate-700">Add Custom Tool / Technology</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Flutter, PyTorch, Figma, SolidWorks..."
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSkill();
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddCustomSkill}
                  className="shrink-0 text-xs font-bold px-4 hover:-translate-y-0.5 active:scale-95 transition-all"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" /> Add
                </Button>
              </div>
            </div>
          </div>

          {/* Card 2: Self-Assessed Skill Level */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Compass className="h-5 w-5 text-emerald-600" /> Overall Proficiency Benchmark
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Calibrates complexity of matched listings</p>
            </div>

            <div className="space-y-3">
              {SKILL_LEVELS.map((level) => {
                const isSelected = selectedLevel === level.id;
                return (
                  <div
                    key={level.id}
                    onClick={() => setSelectedLevel(level.id)}
                    className={`group p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                        : 'border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/70 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-black transition-colors ${isSelected ? 'text-emerald-950' : 'text-slate-900 group-hover:text-emerald-700'}`}>
                        {level.title}
                      </span>
                      <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                        isSelected ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm' : 'border-slate-300 group-hover:border-emerald-400'
                      }`}>
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{level.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: DISCOVERY CATALOG, CAREER PATHS & TOPICS (7 COLS) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          
          {/* Section: Catalog Discovery */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-2">
                  <Search className="h-5 w-5 text-blue-600" /> Explore Verified Skills Catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any skill to instantly add it to your calibrated stack
                </p>
              </div>

              {/* Real-time Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter 50+ skills..."
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100">
              {Object.keys(SKILL_CATEGORIES).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCategoryTab(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer hover:-translate-y-0.5 ${
                    selectedCategoryTab === tab
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Skills Pills Cloud */}
            <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto p-1">
              {availableSkillsFiltered.length > 0 ? (
                availableSkillsFiltered.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer hover:-translate-y-0.5 active:scale-95 ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 ring-2 ring-blue-500/30'
                          : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 hover:border-blue-300 shadow-sm'
                      }`}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : <Plus className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600" />}
                      <span>{skill}</span>
                    </button>
                  );
                })
              ) : (
                <div className="py-6 text-center w-full text-xs text-slate-400">
                  No skills matched "{skillSearch}". You can add it using the "Add Custom Tool" box on the left!
                </div>
              )}
            </div>
          </div>

          {/* Section: Target Career Paths */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-5">
            <div>
              <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-600" /> Target Career Paths & Roles
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select career tracks you are actively pursuing or open to exploring
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CAREER_PATHS.map((career) => {
                const isSelected = selectedCareers.includes(career.id);
                return (
                  <div
                    key={career.id}
                    onClick={() => toggleCareer(career.id)}
                    className={`group flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md active:scale-[0.99] ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                        : 'border-slate-200/90 hover:border-indigo-300 hover:bg-slate-50/70 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl group-hover:scale-110 transition-transform">{career.icon}</span>
                      <span className={`text-xs font-bold transition-colors ${isSelected ? 'text-indigo-950 font-black' : 'text-slate-800 group-hover:text-indigo-700'}`}>
                        {career.label}
                      </span>
                    </div>

                    <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                      isSelected ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-slate-300 group-hover:border-indigo-400'
                    }`}>
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Industry Exploration Topics */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-4">
            <div>
              <h2 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" /> Specialized Industry Interests
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Topics that inspire your future learning, research, and project work
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {EXPLORE_TOPICS.map((topic) => {
                const isSelected = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left text-xs font-bold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:scale-95 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm'
                        : 'border-slate-200/90 hover:border-purple-300 bg-white text-slate-700 hover:bg-purple-50/50 shadow-sm'
                    }`}
                  >
                    <span>{topic}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-purple-600 stroke-[3] ml-1.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTION BUTTONS BAR */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/onboarding/profile')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Education Profile
            </button>

            <Button
              type="submit"
              isLoading={saving}
              className="py-3.5 px-8 text-sm font-bold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 transition-all"
              icon={ArrowRight}
            >
              Continue to Opportunity Preferences (Step 3 of 3)
            </Button>
          </div>

        </div>

      </form>
    </div>
  );
};
