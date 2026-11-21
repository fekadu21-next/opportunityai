import React, { useState, useEffect, useMemo } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  AlertCircle,
  Edit,
  GraduationCap,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  Sparkles,
  Bookmark,
  TrendingUp,
  Zap,
  Heart,
  Compass,
  Plus,
  Search,
  ArrowRight,
  Briefcase,
  Trophy,
  Globe2,
  Layers,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

// Subcomponents with encapsulated data
import RecommendedOpportunities from './RecommendedOpportunities';
import SavedOpportunities from './SavedOpportunities';

const DUMMY_INTERESTS = [
  { id: 1, name: 'Full Stack Development' },
  { id: 2, name: 'AI & Machine Learning' },
  { id: 3, name: 'Cloud & System Architecture' }
];

export const Dashboard = () => {
  // --- ALL HOOKS MUST BE CALLED FIRST (Rules of Hooks) ---
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- STATE MANAGEMENT ---
  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [userInterests, setUserInterests] = useState([]);
  const [savedOpportunities, setSavedOpportunities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeTab, setActiveTab] = useState('recommended'); // 'recommended' | 'saved'
  const [loading, setLoading] = useState(true);

  // --- DASHBOARD USER DATA FETCH ---
  useEffect(() => {
    const fetchDashboardUserData = async () => {
      try {
        const [profileRes, skillsRes] = await Promise.allSettled([
          api.get('/profile'),
          api.get('/user-skills')
        ]);

        setProfile(profileRes.status === 'fulfilled' ? profileRes.value.data.data : null);
        setUserSkills(skillsRes.status === 'fulfilled' ? skillsRes.value.data.data : []);
        // Use profile interests or fallback to dummy data
        setUserInterests(profileRes.status === 'fulfilled' && profileRes.value.data.data?.interests
          ? profileRes.value.data.data.interests
          : DUMMY_INTERESTS);

      } catch (error) {
        console.error('Failed to fetch dashboard user metadata', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardUserData();
  }, []);

  // Track saved IDs for quick icon state
  const savedIdsSet = useMemo(() => new Set(savedOpportunities.map((item) => item.id)), [savedOpportunities]);

  // Derive user's preferred opportunity types from profile or interests
  const userPreferredTypes = useMemo(() => {
    const list = profile?.preferred_opportunity_types || profile?.interests || [];
    return list.map((item) => String(item).toLowerCase().trim());
  }, [profile]);

  // Master definition of the category cards mapped to the 5 opportunities
  const categoryCards = useMemo(() => {
    const allCards = [
      {
        id: 'jobs_internships',
        matches: (types) => types.some((t) => t.includes('job') || t.includes('intern') || t.includes('career')),
        to: '/jobs',
        title: 'Jobs & internships',
        subtitle: 'Career opportunities',
        actionText: 'Browse listings',
        icon: Briefcase,
        iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
        borderHover: 'hover:border-emerald-300',
        textHover: 'group-hover:text-emerald-600',
        actionColor: 'text-emerald-600'
      },
      {
        id: 'scholarships',
        matches: (types) => types.some((t) => t.includes('scholarship') || t.includes('grant') || t.includes('study')),
        to: '/scholarships',
        title: 'Scholarships',
        subtitle: 'Study opportunities',
        actionText: 'Browse grants',
        icon: GraduationCap,
        iconBg: 'bg-blue-50 text-blue-600 border border-blue-100',
        borderHover: 'hover:border-blue-300',
        textHover: 'group-hover:text-blue-600',
        actionColor: 'text-blue-600'
      },
      {
        id: 'training',
        matches: (types) => types.some((t) => t.includes('train') || t.includes('course') || t.includes('bootcamp') || t.includes('skill')),
        to: '/training',
        title: 'Courses & boot camps',
        subtitle: 'Build your skills',
        actionText: 'Browse programs',
        icon: BookOpen,
        iconBg: 'bg-purple-50 text-purple-600 border border-purple-100',
        borderHover: 'hover:border-purple-300',
        textHover: 'group-hover:text-purple-600',
        actionColor: 'text-purple-600'
      },
      {
        id: 'competitions',
        matches: (types) => types.some((t) => t.includes('comp') || t.includes('fellow') || t.includes('hackathon') || t.includes('research') || t.includes('challenge')),
        to: '/competitions',
        title: 'Fellowships & research',
        subtitle: 'Grow your expertise',
        actionText: 'Browse challenges',
        icon: Trophy,
        iconBg: 'bg-amber-50 text-amber-600 border border-amber-100',
        borderHover: 'hover:border-amber-300',
        textHover: 'group-hover:text-amber-600',
        actionColor: 'text-amber-600'
      }
    ];

    if (userPreferredTypes.length > 0) {
      const filtered = allCards.filter((card) => card.matches(userPreferredTypes));
      return filtered.length > 0 ? filtered : allCards;
    }

    return allCards;
  }, [userPreferredTypes]);

  const isProfileComplete = profile && profile.university && profile.degree && userSkills.length > 0;

  // Handle Save / Unsave state across both lists
  const handleToggleSave = async (opportunity, e) => {
    if (e) e.stopPropagation();
    const isCurrentlySaved = savedIdsSet.has(opportunity.id);

    if (isCurrentlySaved) {
      setSavedOpportunities((prev) => prev.filter((item) => item.id !== opportunity.id));
    } else {
      setSavedOpportunities((prev) => [opportunity, ...prev]);
    }

    try {
      if (isCurrentlySaved) {
        await api.delete(`/saved-opportunities/${opportunity.id}`);
      } else {
        await api.post(`/saved-opportunities`, { opportunity_id: opportunity.id });
      }
    } catch (err) {
      console.warn('API sync fallback active (Mock Sync)');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  // --- EARLY RETURNS (AFTER ALL HOOKS) ---
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="relative flex flex-col items-center">
          <div className="h-16 w-16 rounded-2xl bg-white shadow-xl shadow-blue-500/5 flex items-center justify-center border border-slate-100">
            <Activity className="h-6 w-6 animate-spin text-blue-600" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400 animate-pulse">Initializing Dashboard</p>
        </div>
      </div>
    );
  }

  // --- ADMIN REDIRECT (AFTER ALL HOOKS) ---
  if (user?.role?.name === 'Admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">

      {/* --- HERO BANNER: YOUR PERSONALIZED DISCOVERY HUB --- */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-10 text-white shadow-2xl shadow-slate-950/20 border border-slate-900">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-300 border border-blue-500/30">
                <Sparkles className="h-3.5 w-3.5" /> OpportunityAI
              </span>
              <span className="text-xs font-semibold text-slate-400">Your personalized discovery hub</span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                Your next opportunity is out there.
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl font-normal leading-relaxed">
                Discover opportunities matched to your skills, education, and career goals. Powered by real-time eligibility scoring.
              </p>
            </div>

            {/* Quick Search Bar */}
            <form onSubmit={handleSearchSubmit} className="pt-2 max-w-2xl">
              <div className="relative flex items-center">
                <Search className="absolute left-4 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search jobs, scholarships, courses, competitions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 pl-12 pr-28 py-3.5 text-sm font-medium text-white placeholder-slate-400 backdrop-blur-md focus:border-blue-400 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-inner"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Quick Onboarding / Profile Pill Action Links */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 self-start lg:self-center">
            <Link
              to="/onboarding/profile"
              className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl px-5 py-3 transition-all group backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <GraduationCap className="h-4 w-4 text-blue-300 group-hover:text-blue-200 transition-colors" />
                <span className="text-xs font-bold text-white">Step 1: Education Profile</span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to="/onboarding/skills"
              className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl px-5 py-3 transition-all group backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <Zap className="h-4 w-4 text-indigo-300 group-hover:text-indigo-200 transition-colors" />
                <span className="text-xs font-bold text-white">Step 2: Skills & Career</span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to="/onboarding/preferences"
              className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl px-5 py-3 transition-all group backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <Layers className="h-4 w-4 text-emerald-300 group-hover:text-emerald-200 transition-colors" />
                <span className="text-xs font-bold text-white">Step 3: Opportunity Preferences</span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to="/onboarding/summary"
              className="flex items-center justify-between gap-4 bg-blue-600/30 hover:bg-blue-600/40 border border-blue-500/40 rounded-2xl px-5 py-3 transition-all group backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-blue-300 group-hover:text-white transition-colors" />
                <span className="text-xs font-bold text-white">Review Profile Summary</span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-white transition-colors" />
            </Link>
          </div>
        </div>
      </div>

      {/* --- EXPLORE BY CATEGORY (DISPLAYS ONLY WHAT THE USER SELECTS FROM 5 OPPORTUNITIES) --- */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black tracking-tight text-slate-900">
                Explore by category
              </h2>
              {userPreferredTypes.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-200">
                  <Sparkles className="h-3 w-3" /> Personalized ({categoryCards.length} of 4 Active)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Discover tailored paths across global verticals</p>
          </div>

          <Link
            to="/onboarding/preferences"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors self-start sm:self-auto"
          >
            <span>Customize Verticals</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${categoryCards.length === 3 ? 'lg:grid-cols-3' : categoryCards.length === 2 ? 'lg:grid-cols-2 max-w-3xl' : categoryCards.length === 1 ? 'max-w-md' : 'lg:grid-cols-4'} gap-4`}>
          {categoryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                to={card.to}
                className={`group relative rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-2xl hover:shadow-slate-200/60 ${card.borderHover} hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-300 ease-out flex flex-col justify-between`}
              >
                <div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg} mb-4 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1`}>
                    <Icon className="h-6 w-6 stroke-[2]" />
                  </div>
                  <h3 className={`text-base font-bold text-slate-900 ${card.textHover} transition-colors`}>
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{card.subtitle}</p>
                </div>
                <div className={`mt-4 flex items-center gap-1 text-xs font-bold ${card.actionColor}`}>
                  <span>{card.actionText}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* --- INCOMPLETE PROFILE NOTICE --- */}
      {!isProfileComplete && (
        <div className="rounded-3xl bg-amber-50/80 p-6 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">Personalize Your Matches</h3>
              <p className="text-xs font-medium text-amber-700 mt-0.5">
                Complete your 3-step profile to unlock AI matching scores and detailed eligibility explanations for your career goals.
              </p>
            </div>
          </div>
          <Link
            to="/onboarding/profile"
            className="px-5 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 shadow-md shadow-amber-600/20"
          >
            Complete 3-Step Setup →
          </Link>
        </div>
      )}

      {/* --- ACADEMIC & SKILLS SUMMARY BAR --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-xs font-extrabold tracking-wider uppercase text-slate-700 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-blue-600" /> Academic Background
            </h2>
            <Link to="/onboarding/profile" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <Edit className="h-3.5 w-3.5" /> Edit
            </Link>
          </div>

          {profile ? (
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Degree & Specialization</p>
                <p className="text-sm font-extrabold text-slate-900">
                  {profile.degree || "Bachelor's Degree"}
                </p>
                <p className="text-xs font-semibold text-blue-600">
                  {profile.field_of_study || 'Computer Science / Engineering'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Institution</p>
                  <p className="text-xs font-bold text-slate-800 truncate">{profile.university || 'Higher Institution'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Status</p>
                  <p className="text-xs font-bold text-slate-800">{profile.current_status || 'Currently studying'}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">No academic profile data found.</p>
          )}
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm lg:col-span-2 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h2 className="text-xs font-extrabold tracking-wider uppercase text-slate-700 flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-600" /> Your Skills & Career Tracks
              </h2>
              <Link to="/onboarding/skills" className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> Manage Skills
              </Link>
            </div>

            {userSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {userSkills.map((us, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800 border border-blue-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                    {us.skill?.name || us.name}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                <p className="text-xs text-slate-500">No skills added yet. Add your skills to generate match scores.</p>
                <Link to="/onboarding/skills" className="text-xs font-bold text-blue-600 hover:underline">Add Skills</Link>
              </div>
            )}
          </div>

          {profile?.career_interests?.length > 0 && (
            <div className="pt-3 border-t border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Target Career Tracks</p>
              <div className="flex flex-wrap gap-1.5">
                {profile.career_interests.map((ci, idx) => (
                  <span key={idx} className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800 border border-indigo-100">
                    {ci}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- RECOMMENDED OPPORTUNITIES SECTION --- */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight text-slate-900">
                Recommended for you
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 border border-emerald-200">
                AI Scored
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Matched according to your degree, skills profile, and geographic preferences
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/search"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-2xl">
              <button
                onClick={() => setActiveTab('recommended')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'recommended'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200/60'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" /> Recommended
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'saved'
                    ? 'bg-white text-amber-700 shadow-sm border border-slate-200/60'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" /> Saved
                <span className="ml-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px]">
                  {savedOpportunities.length}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* FEED COMPONENTS */}
        {activeTab === 'recommended' && (
          <RecommendedOpportunities
            userProfile={profile}
            userSkills={userSkills}
            savedIdsSet={savedIdsSet}
            handleToggleSave={handleToggleSave}
          />
        )}

        {activeTab === 'saved' && (
          <SavedOpportunities
            savedOpportunities={savedOpportunities}
            setSavedOpportunities={setSavedOpportunities}
            handleToggleSave={handleToggleSave}
            setActiveTab={setActiveTab}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;