import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BookOpen, AlertCircle, Edit, GraduationCap, CheckCircle2, Activity, ArrowUpRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

export const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role?.name === 'Admin') {
    return <Navigate to="/admin" replace />;
  }

  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [profileRes, skillsRes] = await Promise.all([
          api.get('/profile'),
          api.get('/user-skills')
        ]);
        setProfile(profileRes.data.data);
        setUserSkills(skillsRes.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="relative flex flex-col items-center">
          <div className="h-16 w-16 rounded-2xl bg-white shadow-xl shadow-blue-500/5 flex items-center justify-center border border-slate-100">
            <Activity className="h-6 w-6 animate-spin text-blue-600" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400 animate-pulse">Initializing Terminal</p>
        </div>
      </div>
    );
  }

  const isProfileComplete = profile && profile.university && profile.degree;

  return (
    <div className="w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">

      {/* Top Banner Branding / Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-950/10 border border-slate-900">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 backdrop-blur-md">
              <Sparkles className="h-6 w-6 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Welcome back, {user?.name}</h1>
              <p className="mt-1 text-sm text-slate-400 font-medium">Manage your profile and skills to find the best scholarships.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Validation Status Message */}
      {!isProfileComplete && (
        <div className="rounded-2xl bg-orange-50/60 p-5 border border-orange-200/60 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700 border border-orange-200">
              <AlertCircle className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-orange-900">Your profile is incomplete</h3>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-orange-700 leading-relaxed">Complete your academic profile to get matched with scholarships.</p>
            </div>
          </div>
          <Link
            to="/profile/edit"
            className="inline-flex items-center justify-center rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-600/10 hover:bg-orange-700 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            Complete Profile
          </Link>
        </div>
      )}

      {/* Main Structural Hub Terminal Grid Panels */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

        {/* PANEL: ACADEMIC METADATA MATRIX */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 relative group">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-blue-600 stroke-[2.2]" />
              Academic Profile
            </h2>
            <Link
              to="/profile/edit"
              className="p-2 rounded-xl border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50/50 transition-all cursor-pointer"
            >
              <Edit className="h-4 w-4 stroke-[2.2]" />
            </Link>
          </div>

          {profile ? (
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                { title: 'University', value: profile.university },
                { title: 'Degree', value: profile.degree },
                { title: 'Field of Study', value: profile.field_of_study },
                { title: 'GPA', value: profile.gpa },
                { title: 'English Level', value: profile.english_level },
                { title: 'Country', value: profile.country?.name },
              ].map((item, index) => (
                <div key={index} className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/40">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{item.title}</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">{item.value || 'Not set'}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm font-medium text-slate-400">No profile data available.</p>
            </div>
          )}
        </div>

        {/* PANEL: CORE GLOBAL COMPETENCIES */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 relative group">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-blue-600 stroke-[2.2]" />
              My Skills
            </h2>
            <Link
              to="/skills"
              className="p-2 rounded-xl border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50/50 transition-all cursor-pointer"
            >
              <Edit className="h-4 w-4 stroke-[2.2]" />
            </Link>
          </div>

          {userSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2.5">
              {userSkills.map((us) => (
                <span
                  key={us.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50/60 px-3 py-2 text-xs font-bold text-blue-700 border border-blue-200/60 backdrop-blur-sm transition-all duration-200 hover:bg-blue-50 hover:border-blue-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5] text-blue-500" />
                  {us.skill.name} ({us.proficiency_level})
                </span>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-slate-400 mb-3">You haven't added any skills yet.</p>
              <Link
                to="/skills"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-600 hover:text-blue-700 transition-colors"
              >
                + Add Skills <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};