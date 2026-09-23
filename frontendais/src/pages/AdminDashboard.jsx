import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  LayoutDashboard,
  Settings,
  Activity,
  BookOpen,
  GraduationCap,
  Sparkles,
  RefreshCw,
  UserCheck,
  TrendingUp,
  ArrowUpRight,
  Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Navigate } from 'react-router-dom';
import { SkillManagement } from './SkillManagement';
import { UserManagement } from './UserManagement';
import TrustedSourceManagement from './TrustedSourceManagement';
import { FieldOfStudyManagement } from './FieldOfStudyManagement';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core Data States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [fieldsOfStudy, setFieldsOfStudy] = useState([]);

  // System States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, skillsRes, fieldsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/skills?all=true'),
        api.get('/fields-of-study'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.data || []);
      setSkills(skillsRes.data.data || []);
      setFieldsOfStudy(fieldsRes.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to sync system analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const fetchSkillsOnly = async () => {
    try {
      const res = await api.get('/skills?all=true');
      setSkills(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFieldsOnly = async () => {
    try {
      const res = await api.get('/fields-of-study');
      setFieldsOfStudy(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Authorization Guard
  if (user?.role?.name !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Modern Skeleton Loading View
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-slate-50/60">
        <div className="relative flex flex-col items-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-2xl shadow-indigo-500/10 border border-slate-100">
            <div className="absolute inset-0 rounded-3xl bg-indigo-500/10 animate-ping" />
            <Activity className="h-8 w-8 text-indigo-600 animate-spin" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">
            Initializing Admin Suite...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">

      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-950/20 border border-slate-800/80">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 backdrop-blur-xl shadow-inner">
              <ShieldAlert className="h-7 w-7 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Platform Operations</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 border border-indigo-500/20">
                  <Sparkles className="h-3 w-3" /> v2.4
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400 font-medium max-w-xl">
                Real-time command center for skill matrix cataloging, user access control, and telemetry tracking.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700/60 backdrop-blur-md transition-all active:scale-95 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
              <span>Sync System</span>
            </button>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase text-emerald-400">Live Services</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert Box */}
      {error && (
        <div className="rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-800 border border-rose-200/80 flex items-center justify-between animate-in slide-in-from-top-2 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 animate-pulse" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-xs text-rose-600 hover:underline">Dismiss</button>
        </div>
      )}

      {/* Segment Navigation Bar */}
      <div className="bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80 backdrop-blur-md">
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'dashboard', label: 'Metrics Overview', icon: LayoutDashboard },
            { id: 'skills', label: 'Skills Database', icon: Settings },
            { id: 'fields', label: 'Fields of Study', icon: BookOpen },
            { id: 'users', label: 'Student Roster', icon: Users },
            { id: 'trusted-sources', label: 'Trusted Sources', icon: Globe },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 cursor-pointer ${isActive
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
              >
                <Icon className={`h-4 w-4 stroke-[2.2] ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Panels */}
      <div className="min-h-[48vh]">
        {/* VIEW 1: DASHBOARD ANALYTICS */}
        {activeTab === 'dashboard' && stats && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* KPI Stat Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[
                {
                  title: 'Active Students',
                  value: stats.students_registered ?? 0,
                  icon: Users,
                  color: 'indigo',
                  accent: 'bg-indigo-500/10 text-indigo-600',
                  badge: '+12% this month'
                },
                {
                  title: 'Skill Inventory',
                  value: stats.total_skills ?? 0,
                  icon: BookOpen,
                  color: 'violet',
                  accent: 'bg-violet-500/10 text-violet-600',
                  badge: 'Global Index'
                },
                {
                  title: 'Verified Profiles',
                  value: stats.profiles_completed ?? 0,
                  icon: GraduationCap,
                  color: 'emerald',
                  accent: 'bg-emerald-500/10 text-emerald-600',
                  badge: 'Fully Onboarded'
                },
              ].map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div key={idx} className="bg-white border border-slate-200/80 p-6 rounded-3xl relative overflow-hidden shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold tracking-wider uppercase text-slate-400">{card.title}</p>
                      <div className={`p-2.5 rounded-2xl ${card.accent} transition-transform group-hover:scale-110`}>
                        <Icon className="h-5 w-5 stroke-[2]" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{card.value}</span>
                      <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/80 flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                        {card.badge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Users Table */}
            <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Recent Platform Registrations</h2>
                    <p className="text-xs text-slate-500">Latest student accounts created across universities.</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('users')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  View All Roster <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/80">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3.5 text-left text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3.5 text-right text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {stats.recent_registrations?.map((u) => (
                      <tr key={u.id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center border border-slate-200">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-bold text-slate-900">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">{u.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-bold text-slate-400">
                          {new Date(u.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                    {(!stats.recent_registrations || stats.recent_registrations.length === 0) && (
                      <tr>
                        <td colSpan="3" className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
                          No recent student registrations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: SKILLS MANAGER */}
        {activeTab === 'skills' && (
          <SkillManagement skills={skills} onRefresh={fetchSkillsOnly} setError={setError} />
        )}

        {/* VIEW 3: FIELDS OF STUDY MANAGER */}
        {activeTab === 'fields' && (
          <FieldOfStudyManagement fields={fieldsOfStudy} onRefresh={fetchFieldsOnly} setError={setError} />
        )}

        {/* VIEW 4: USER MANAGER */}
        {activeTab === 'users' && <UserManagement users={users} />}

        {/* VIEW 5: TRUSTED SOURCES MANAGER */}
        {activeTab === 'trusted-sources' && <TrustedSourceManagement />}
      </div>
    </div>
  );
};