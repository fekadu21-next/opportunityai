import React, { useState, useEffect, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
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
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

// Subcomponents with encapsulated data
import RecommendedOpportunities from './RecommendedOpportunities';
import SavedOpportunities from './SavedOpportunities';

const DUMMY_INTERESTS = [
  { id: 1, name: 'Full Stack Development' },
  { id: 2, name: 'Mobile Systems & SQLite Sync' },
  { id: 3, name: 'Cloud & System Architecture' }
];

export const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role?.name === 'Admin') {
    return <Navigate to="/admin" replace />;
  }

  // --- STATE MANAGEMENT ---
  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [userInterests, setUserInterests] = useState([]);
  const [savedOpportunities, setSavedOpportunities] = useState([]);

  const [activeTab, setActiveTab] = useState('recommended'); // 'recommended' | 'saved'
  const [loading, setLoading] = useState(true);

  // --- DASHBOARD USER DATA FETCH ---
  useEffect(() => {
    const fetchDashboardUserData = async () => {
      try {
        const [profileRes, skillsRes, interestsRes] = await Promise.allSettled([
          api.get('/profile'),
          api.get('/user-skills'),
          api.get('/user-interests')
        ]);

        setProfile(profileRes.status === 'fulfilled' ? profileRes.value.data.data : null);
        setUserSkills(skillsRes.status === 'fulfilled' ? skillsRes.value.data.data : []);
        setUserInterests(interestsRes.status === 'fulfilled' ? interestsRes.value.data.data : DUMMY_INTERESTS);

      } catch (error) {
        console.error('Failed to fetch dashboard user metadata', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardUserData();
  }, []);

  const isProfileComplete = profile && profile.university && profile.degree;

  // Track saved IDs for quick icon state
  const savedIdsSet = useMemo(() => new Set(savedOpportunities.map((item) => item.id)), [savedOpportunities]);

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

  return (
    <div className="w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">

      {/* --- HERO BANNER --- */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-950/10 border border-slate-900">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 backdrop-blur-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Dashboard
              </h1>
            </div>

            <p className="text-slate-400 font-medium mb-6 max-w-xl">
              Welcome back, <span className="text-white font-bold">{user?.name || 'Developer'}</span>. Here is your central hub for matched software engineering, scholarship, and career opportunities.
            </p>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="p-2.5 bg-blue-500/20 rounded-xl text-blue-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Recommendations</p>
                  <p className="text-2xl font-bold text-white">Active</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="p-2.5 bg-amber-500/20 rounded-xl text-amber-400">
                  <Bookmark className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Saved Pipeline</p>
                  <p className="text-2xl font-bold text-white">{savedOpportunities.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Link to="/profile/edit" className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-5 py-3 transition-all group">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-5 w-5 text-slate-300 group-hover:text-white transition-colors" />
                <span className="text-sm font-semibold text-white">Update Profile</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link to="/skills" className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-5 py-3 transition-all group">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-blue-300 group-hover:text-blue-200 transition-colors" />
                <span className="text-sm font-semibold text-white">Manage Skills</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link to="/interests" className="flex items-center justify-between gap-4 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-5 py-3 transition-all group">
              <div className="flex items-center gap-3">
                <Heart className="h-5 w-5 text-fuchsia-300 group-hover:text-fuchsia-200 transition-colors" />
                <span className="text-sm font-semibold text-white">Manage Interests</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
            </Link>
          </div>
        </div>
      </div>

      {/* --- INCOMPLETE PROFILE NOTICE --- */}
      {!isProfileComplete && (
        <div className="rounded-2xl bg-amber-50 p-5 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-900">Incomplete Profile</h3>
              <p className="text-xs font-medium text-amber-700 mt-1">Add your degree and university details to refine matching recommendations.</p>
            </div>
          </div>
          <Link to="/profile/edit" className="px-4 py-2 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0">
            Complete Now
          </Link>
        </div>
      )}

      {/* --- ACADEMIC & SKILLS SUMMARY --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200/80 p-5 rounded-3xl shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-slate-400" /> Academic Profile
            </h2>
            <Link to="/profile/edit" className="text-slate-400 hover:text-blue-600"><Edit className="h-4 w-4" /></Link>
          </div>
          {profile ? (
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Degree & Specialization</p>
                <p className="text-sm font-semibold text-slate-900">{profile.degree || 'B.Sc.'} in {profile.field_of_study || 'Computer Science'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">University</p>
                <p className="text-sm font-semibold text-slate-900">{profile.university || 'Higher Education Institution'}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">No academic profile data found.</p>
          )}
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-3xl shadow-sm lg:col-span-2">
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-500" /> Key Skills
              </h2>
              <Link to="/skills" className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1"><Plus className="h-3 w-3" /> Edit Skills</Link>
            </div>
            {userSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {userSkills.map((us, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-800 border border-blue-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                    {us.skill?.name || us.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No skills listed yet.</p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 flex items-center gap-2">
                <Compass className="h-4 w-4 text-fuchsia-500" /> Track Interests
              </h2>
              <Link to="/interests" className="text-fuchsia-600 hover:text-fuchsia-700 text-xs font-bold flex items-center gap-1"><Plus className="h-3 w-3" /> Edit Interests</Link>
            </div>
            {userInterests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {userInterests.map((interest, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg bg-fuchsia-50 px-2.5 py-1.5 text-xs font-bold text-fuchsia-800 border border-fuchsia-100">
                    <Heart className="h-3.5 w-3.5 text-fuchsia-500" />
                    {interest.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No interests listed yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* --- OPPORTUNITY SECTION --- */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 p-1 bg-slate-100/80 rounded-2xl">
            <button
              onClick={() => setActiveTab('recommended')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'recommended' ? 'bg-white text-blue-700 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              <TrendingUp className="h-4 w-4" /> Recommended
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'saved' ? 'bg-white text-amber-700 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              <Bookmark className="h-4 w-4" /> Saved Items
              <span className="ml-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px]">{savedOpportunities.length}</span>
            </button>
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