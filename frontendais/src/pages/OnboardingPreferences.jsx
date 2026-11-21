import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Globe2,
  Briefcase,
  GraduationCap,
  Clock,
  DollarSign,
  Layers,
  MapPin,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Trophy,
  Filter,
  Sliders,
  CheckSquare,
  Square
} from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';

const OPPORTUNITY_TYPES = [
  {
    id: 'scholarships',
    label: 'Scholarships',
    category: 'Study Opportunities',
    desc: 'Undergraduate, Master’s & PhD academic grants and research funding',
    icon: GraduationCap,
    color: 'text-blue-600',
    borderActive: 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/70',
    badge: 'Grants & Fellowships'
  },
  {
    id: 'internships',
    label: 'Internships',
    category: 'Industry Traineeships',
    desc: 'Practical hands-on industry apprenticeships and summer cohorts',
    icon: Globe2,
    color: 'text-indigo-600',
    borderActive: 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/70',
    badge: 'Early Career'
  },
  {
    id: 'jobs',
    label: 'Jobs',
    category: 'Employment',
    desc: 'Full-time, part-time, and graduate roles in tech and business',
    icon: Briefcase,
    color: 'text-emerald-600',
    borderActive: 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/70',
    badge: 'Direct Hire'
  },
  {
    id: 'training',
    label: 'Training Programs',
    category: 'Skill Building',
    desc: 'Intensive professional boot camps, cohorts, and certified courses',
    icon: BookOpen,
    color: 'text-purple-600',
    borderActive: 'border-purple-600 ring-2 ring-purple-500/20 bg-purple-50/70',
    badge: 'Bootcamps'
  },
  {
    id: 'competitions',
    label: 'Competitions',
    category: 'Hackathons & Prizes',
    desc: 'Global hackathons, research cups, prizes, and sponsored challenges',
    icon: Trophy,
    color: 'text-amber-600',
    borderActive: 'border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/70',
    badge: 'Prizes & Awards'
  },
];

const WORK_ARRANGEMENTS = [
  { id: 'Remote / online', label: 'Remote / online', desc: 'Work or study globally from anywhere with high-speed internet' },
  { id: 'Hybrid', label: 'Hybrid', desc: 'Balanced combination of remote work and occasional on-site collaboration' },
  { id: 'Onsite / in person', label: 'Onsite / in person', desc: 'Physical laboratory, campus, or corporate office presence' },
  { id: 'Any arrangement', label: 'Any arrangement', desc: 'Fully flexible across all formats' },
];

const REGIONS = [
  'Worldwide / Remote',
  'Ethiopia',
  'Africa',
  'Europe',
  'North America',
  'Asia'
];

const FUNDING_OPTIONS = [
  { value: 'Fully funded preferred', label: 'Fully funded preferred (Tuition + Stipend)', desc: 'Covers all educational, travel, or living costs' },
  { value: 'Partially funded', label: 'Partially funded', desc: 'Covers partial tuition or provides modest stipends' },
  { value: 'Any funding model', label: 'Any funding model', desc: 'Open to self-sponsored or paid positions' }
];

const EXPERIENCE_LEVELS = [
  'Internship / Entry level',
  'Mid level',
  'Senior level',
  'Any level'
];

const START_TIMELINES = [
  'Immediately',
  'Within 3 months',
  'Within 6 months',
  'Flexible'
];

const WEEKLY_HOURS = [
  'Less than 10 hours',
  '10–20 hours',
  '20–40 hours',
  'Full-time (40+ hours)'
];

export const OnboardingPreferences = () => {
  const navigate = useNavigate();

  const [selectedTypes, setSelectedTypes] = useState(['internships', 'jobs', 'scholarships']);
  const [workArrangement, setWorkArrangement] = useState('Remote / online');
  const [selectedRegions, setSelectedRegions] = useState(['Worldwide / Remote', 'Ethiopia']);
  const [fundingPreference, setFundingPreference] = useState('Fully funded preferred');
  const [experienceLevel, setExperienceLevel] = useState('Internship / Entry level');
  const [startTimeline, setStartTimeline] = useState('Within 3 months');
  const [weeklyHours, setWeeklyHours] = useState('10–20 hours');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        const p = res.data?.data;
        if (p) {
          if (p.preferred_opportunity_types?.length) setSelectedTypes(p.preferred_opportunity_types);
          else if (p.interests?.length) setSelectedTypes(p.interests.map((i) => i.toLowerCase()));

          if (p.work_arrangement) setWorkArrangement(p.work_arrangement);
          if (p.preferred_regions?.length) setSelectedRegions(p.preferred_regions);
          if (p.funding_preference) setFundingPreference(p.funding_preference);
          if (p.experience_level) setExperienceLevel(p.experience_level);
          if (p.start_timeline) setStartTimeline(p.start_timeline);
          if (p.weekly_hours) setWeeklyHours(p.weekly_hours);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const toggleType = (id) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const toggleRegion = (reg) => {
    setSelectedRegions((prev) =>
      prev.includes(reg) ? prev.filter((r) => r !== reg) : [...prev, reg]
    );
  };

  const selectAllTypes = () => {
    if (selectedTypes.length === OPPORTUNITY_TYPES.length) {
      setSelectedTypes([]);
    } else {
      setSelectedTypes(OPPORTUNITY_TYPES.map((t) => t.id));
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (selectedTypes.length === 0) {
      setError('Please choose at least one opportunity type to populate your discovery feed.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await api.put('/profile', {
        preferred_opportunity_types: selectedTypes,
        interests: selectedTypes, // synchronized for backward compatibility
        work_arrangement: workArrangement,
        preferred_regions: selectedRegions,
        funding_preference: fundingPreference,
        experience_level: experienceLevel,
        start_timeline: startTimeline,
        weekly_hours: weeklyHours,
      });

      // Navigate to Screen 6: Profile Summary before dashboard recommendations
      navigate('/onboarding/summary');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading your preferences</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* FULL-WIDTH HERO STEPPER HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-10 text-white shadow-2xl shadow-slate-950/20 border border-slate-900">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2 max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
                <Sparkles className="h-3.5 w-3.5 fill-emerald-300" /> Step 3 of 3 · Target Opportunity Preferences
              </span>
              <span className="text-xs font-semibold text-slate-400">Personalized Matching</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              What opportunities do you want?
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              Skills tell our AI what you can do. Preferences define what you actually want to pursue. Select your targets from the 5 global verticals below to customize your dashboard.
            </p>
          </div>

          {/* Stepper Visual Badges */}
          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center bg-white/5 border border-white/10 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner">
            <button
              onClick={() => navigate('/onboarding/profile')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Step 1: Profile"
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </button>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-emerald-500" />
            <button
              onClick={() => navigate('/onboarding/skills')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Step 2: Skills"
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </button>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-emerald-500" />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-400/50">
              3
            </div>
          </div>
        </div>

        {/* Progress Bar & Vertical Counter */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-medium">Active Opportunity Targets:</span>
            <span className="font-extrabold text-emerald-400">{selectedTypes.length} of 5 Selected</span>
          </div>
          <div className="w-full sm:w-80 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.round((selectedTypes.length / 5) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-700 border border-red-200 shadow-sm animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* SECTION 1: 5 OPPORTUNITY TYPES IN RESPONSIVE FULL-WIDTH 5-COLUMN GRID */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-600" />
                <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                  Select Opportunity Verticals
                </h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-black text-emerald-800">
                  5 Categories
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Your dashboard "Explore by category" will dynamically show only the categories you activate below.
              </p>
            </div>

            <button
              type="button"
              onClick={selectAllTypes}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 cursor-pointer self-start sm:self-center transition-colors"
            >
              {selectedTypes.length === OPPORTUNITY_TYPES.length ? (
                <>
                  <CheckSquare className="h-4 w-4 text-blue-600" /> Deselect All
                </>
              ) : (
                <>
                  <Square className="h-4 w-4 text-slate-400" /> Select All 5
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {OPPORTUNITY_TYPES.map((type) => {
              const isSelected = selectedTypes.includes(type.id);
              const Icon = type.icon;
              return (
                <div
                  key={type.id}
                  onClick={() => toggleType(type.id)}
                  className={`group relative p-5 rounded-3xl border-2 cursor-pointer transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5 active:scale-[0.99] ${
                    isSelected
                      ? `${type.borderActive} shadow-lg shadow-slate-200/50 scale-[1.02]`
                      : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70 hover:shadow-md'
                  }`}
                >
                  {/* Top Bar with Icon & Check */}
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-110 ${
                        isSelected ? 'bg-white text-slate-900 shadow-md' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Icon className={`h-6 w-6 ${type.color}`} />
                      </div>

                      <div className={`h-6 w-6 rounded-xl border flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/20'
                          : 'border-slate-300 bg-white group-hover:border-emerald-400'
                      }`}>
                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {type.category}
                      </span>
                      <h3 className={`text-base font-black tracking-tight transition-colors ${isSelected ? 'text-slate-950 font-black' : 'text-slate-800 group-hover:text-emerald-700'}`}>
                        {type.label}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed pt-1 font-normal">
                        {type.desc}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Tag */}
                  <div className="pt-4 mt-3 border-t border-slate-200/40 flex items-center justify-between">
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-emerald-700 font-black' : 'text-slate-400'}`}>
                      {isSelected ? '✓ Active in Dashboard' : 'Click to add'}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 bg-white/70 px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs">
                      {type.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: 2-COLUMN POWER LAYOUT FOR DETAILED PARAMETERS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: WORK ARRANGEMENTS & REGIONS (7 COLS) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* WORK / STUDY ARRANGEMENT */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-600" />
                <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                  Preferred Work or Study Arrangement
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                How and where you prefer to attend lectures, cohorts, or perform day-to-day work.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {WORK_ARRANGEMENTS.map((arr) => {
                  const isSelected = workArrangement === arr.id;
                  return (
                    <div
                      key={arr.id}
                      onClick={() => setWorkArrangement(arr.id)}
                      className={`group p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                          : 'border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/60 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-black transition-colors ${isSelected ? 'text-emerald-950' : 'text-slate-800 group-hover:text-emerald-700'}`}>
                          {arr.label}
                        </span>
                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm' : 'border-slate-300 group-hover:border-emerald-400'
                        }`}>
                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 leading-snug">{arr.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PREFERRED REGIONS */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                    Target Geographic Regions
                  </h2>
                </div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 shadow-2xs">
                  {selectedRegions.length} selected
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Filter opportunities originating from or eligible to residents of specific territories.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {REGIONS.map((region) => {
                  const isSelected = selectedRegions.includes(region);
                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => toggleRegion(region)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border text-left text-xs font-bold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:scale-95 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 shadow-sm ring-1 ring-indigo-500/20'
                          : 'border-slate-200/90 hover:border-indigo-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
                      }`}
                    >
                      <span>{region}</span>
                      <div className={`h-4 w-4 rounded-md border flex items-center justify-center shrink-0 ml-2 transition-all ${
                        isSelected ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-slate-300 bg-white'
                      }`}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: FUNDING, EXPERIENCE, TIMELINE & HOURS (5 COLS) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Sliders className="h-4 w-4 text-blue-600" />
                <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                  Eligibility & Dedication Constraints
                </h2>
              </div>

              {/* Funding Preference */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-emerald-600" /> Funding Preference
                </label>
                <div className="space-y-2.5">
                  {FUNDING_OPTIONS.map((f) => {
                    const isSelected = fundingPreference === f.value;
                    return (
                      <div
                        key={f.value}
                        onClick={() => setFundingPreference(f.value)}
                        className={`group p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/60 text-emerald-950 font-bold shadow-sm'
                            : 'border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/60 text-slate-700 bg-white'
                        }`}
                      >
                        <p className="text-xs font-bold transition-colors group-hover:text-emerald-700">{f.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{f.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-blue-600" /> Target Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              {/* Start Timeline */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-purple-600" /> Availability / Start Timeline
                </label>
                <select
                  value={startTimeline}
                  onChange={(e) => setStartTimeline(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer"
                >
                  {START_TIMELINES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Weekly Dedication Hours */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-amber-600" /> Weekly Dedication Time
                </label>
                <select
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer"
                >
                  {WEEKLY_HOURS.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

        </div>

        {/* FULL-WIDTH BOTTOM ACTIONS */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate('/onboarding/skills')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-slate-700 hover:text-slate-950 border border-slate-300 rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 active:scale-95 cursor-pointer transition-all shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Step 2 (Skills)
          </button>

          <Button
            type="submit"
            isLoading={saving}
            className="w-full sm:w-auto py-3.5 px-8 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-600/25 hover:shadow-emerald-600/40 hover:-translate-y-0.5 active:scale-95 border-0 cursor-pointer transition-all"
            icon={ArrowRight}
          >
            Save Preferences and Review Profile →
          </Button>
        </div>

      </form>
    </div>
  );
};

export default OnboardingPreferences;
