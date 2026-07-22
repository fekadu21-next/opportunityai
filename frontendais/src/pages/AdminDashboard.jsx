import React, { useState, useEffect } from 'react';
import { Plus, ShieldAlert, Users, LayoutDashboard, Settings, Eye, X, Check, Activity, BookOpen, GraduationCap, Search, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Navigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Skill Manage States
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);

  // User View States
  const [viewUser, setViewUser] = useState(null);
  const [searchUserTerm, setSearchUserTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, skillsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/skills?all=true')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.data || []);
      setSkills(skillsRes.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkillName || !newSkillCategory) return setError('Please fill all skill fields');

    setAddingSkill(true);
    setError('');
    try {
      await api.post('/skills', {
        name: newSkillName,
        category: newSkillCategory
      });
      setNewSkillName('');
      setNewSkillCategory('');
      await fetchSkills();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  const fetchSkills = async () => {
    const res = await api.get('/skills?all=true');
    setSkills(res.data.data || []);
  };

  const handleToggleSkillActive = async (skill) => {
    try {
      await api.put(`/skills/${skill.id}`, {
        is_active: !skill.is_active
      });
      await fetchSkills();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update skill status.');
    }
  };

  const handleUpdateSkill = async (e) => {
    e.preventDefault();
    if (!editingSkill.name || !editingSkill.category) return setError('Please fill all skill fields');

    try {
      await api.put(`/skills/${editingSkill.id}`, {
        name: editingSkill.name,
        category: editingSkill.category
      });
      setEditingSkill(null);
      await fetchSkills();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update skill.');
    }
  };

  const filteredUsers = users.filter(u => {
    if (!searchUserTerm) return true;
    const term = searchUserTerm.toLowerCase();
    const matchesName = u.name?.toLowerCase().includes(term);
    const matchesEmail = u.email?.toLowerCase().includes(term);
    const matchesUni = u.profile?.university?.toLowerCase().includes(term);
    return matchesName || matchesEmail || matchesUni;
  });

  if (user?.role?.name !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="relative flex flex-col items-center">
          <div className="h-16 w-16 rounded-2xl bg-white shadow-xl shadow-blue-500/5 flex items-center justify-center border border-slate-100">
            <Activity className="h-6 w-6 animate-spin text-blue-600" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400 animate-pulse">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">

      {/* Top Banner Branding / Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-950/10 border border-slate-900">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 backdrop-blur-md">
              <ShieldAlert className="h-6 w-6 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-slate-400 font-medium">Monitor platform activity and manage system data.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-center bg-slate-900/60 border border-slate-800/80 rounded-xl p-2.5 px-4 backdrop-blur-md">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-300">Admin Account</span>
          </div>
        </div>
      </div>

      {/* Real-time Dynamic Status/Error Log Alert Box */}
      {error && (
        <div className="rounded-2xl bg-rose-50/50 p-4 text-sm font-medium text-rose-800 border border-rose-100 backdrop-blur-md flex items-center gap-3 animate-in slide-in-from-top-2">
          <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Glass-styled Segmented Navigation Controllers */}
      <div className="bg-white border border-slate-200/80 p-1.5 rounded-2xl shadow-sm overflow-x-auto scrollbar-none flex whitespace-nowrap">
        <div className="flex space-x-1 w-full">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'skills', label: 'Manage Skills', icon: Settings },
            { id: 'users', label: 'View Users', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold tracking-tight transition-all duration-200 cursor-pointer ${isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
              >
                <Icon className={`h-4 w-4 stroke-[2.2] ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Action Hub Terminal Grid Panels */}
      <div className="min-h-[45vh]">

        {/* PANEL: OVERVIEW METRICS */}
        {activeTab === 'dashboard' && stats && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-400">
            {/* Structural Numerical Metric Data Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                { title: 'Students Registered', value: stats.students_registered, icon: Users, color: 'from-blue-500 to-cyan-500' },
                { title: 'Total Skills', value: stats.total_skills, icon: BookOpen, color: 'from-indigo-500 to-blue-600' },
                { title: 'Profiles Completed', value: stats.profiles_completed, icon: GraduationCap, color: 'from-violet-500 to-purple-600' },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="bg-white border border-slate-200/80 p-6 rounded-2xl relative overflow-hidden group hover:shadow-md transition-all duration-300">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.06] text-slate-900 transition-opacity pointer-events-none">
                      <Icon className="h-24 w-24 stroke-[1.5]" />
                    </div>
                    <p className="text-xs font-bold tracking-wider uppercase text-slate-400">{card.title}</p>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold tracking-tight text-slate-900">{card.value}</span>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">Live</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Platform Recent Activations Table Registry */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700">Real-Time Ingestion Logs</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/70">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Name</th>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Email</th>
                      <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {stats.recent_registrations.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/60 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{u.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">{u.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-400 group-hover:text-slate-600 transition-colors">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {stats.recent_registrations.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-6 py-12 text-center text-sm font-medium text-slate-400">No recent registrations.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: SKILLS ARCHITECTURE INTERFACE */}
        {activeTab === 'skills' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-400">
            {/* Formulation Entry Fields Input Box */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm">
              <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700 mb-5 flex items-center gap-2">
                <Plus className="h-4 w-4 text-blue-600 stroke-[2.5]" />
                Add Skill
              </h2>
              <form onSubmit={handleAddSkill} className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
                <div className="w-full">
                  <Input
                    id="skill_name"
                    label="Skill Name"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g. React"
                  />
                </div>
                <div className="w-full">
                  <Input
                    id="skill_category"
                    label="Category"
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    placeholder="e.g. Programming"
                  />
                </div>
                <Button type="submit" isLoading={addingSkill} className="w-full font-bold h-11 shadow-sm shadow-blue-500/10">
                  Save
                </Button>
              </form>
            </div>

            {/* Modular Skill Edit Window Wrapper */}
            {editingSkill && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-bold tracking-tight text-slate-900">Edit Skill</h3>
                    <button onClick={() => setEditingSkill(null)} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <form onSubmit={handleUpdateSkill} className="space-y-5">
                    <Input
                      id="edit_skill_name"
                      label="Skill Name"
                      value={editingSkill.name}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                    />
                    <Input
                      id="edit_skill_category"
                      label="Category"
                      value={editingSkill.category}
                      onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                      <Button type="button" variant="secondary" onClick={() => setEditingSkill(null)} className="font-semibold">Cancel</Button>
                      <Button type="submit" className="font-semibold">Update Skill</Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Global Competencies Table Matrix Mapping */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700">Global Skills List</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/70">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Skill Name</th>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Category</th>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {skills.map(skill => (
                      <tr key={skill.id} className={`hover:bg-slate-50/60 transition-colors ${!skill.is_active ? 'opacity-50 bg-slate-50/30' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{skill.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">{skill.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${skill.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                            {skill.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                          <div className="flex justify-end gap-4">
                            <button
                              onClick={() => setEditingSkill(skill)}
                              className="text-blue-600 hover:text-blue-900 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleToggleSkillActive(skill)}
                              className={`${skill.is_active ? 'text-amber-600 hover:text-amber-900' : 'text-emerald-600 hover:text-emerald-900'} transition-colors cursor-pointer`}
                            >
                              {skill.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {skills.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-center text-sm font-medium text-slate-400">No skills found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: STUDENT IDENTITIES CATALOGUE */}
        {activeTab === 'users' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-400">
            {/* Full Screen View Profile Identity Modal */}
            {viewUser && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 overflow-hidden">
                  <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
                        {viewUser.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-slate-900">Student Profile Details</h3>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">User Information</p>
                      </div>
                    </div>
                    <button onClick={() => setViewUser(null)} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="p-6 overflow-y-auto space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {[
                        { label: 'Name', val: viewUser.name },
                        { label: 'Email', val: viewUser.email },
                        { label: 'Country', val: viewUser.profile?.country?.name },
                        { label: 'University', val: viewUser.profile?.university },
                        { label: 'Degree', val: viewUser.profile?.degree },
                      ].map((field, index) => (
                        <div key={index} className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/40">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{field.label}</p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">{field.val || 'Unconfigured'}</p>
                        </div>
                      ))}
                      <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/40">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Profile Status</p>
                        <p className="mt-1.5">
                          {viewUser.profile && viewUser.profile.university && viewUser.profile.degree ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">Completed</span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">Incomplete</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Skills</p>
                      {viewUser.userSkills && viewUser.userSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {viewUser.userSkills.map(us => (
                            <span key={us.id} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50/60 px-3 py-1.5 text-xs font-bold text-blue-700 border border-blue-200/60 backdrop-blur-sm">
                              {us.skill?.name || 'Unknown Skill'}
                              <span className="h-1 w-1 rounded-full bg-blue-400" />
                              <span className="text-slate-500 font-medium">{us.proficiency_level}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-slate-400 bg-slate-50 p-4 rounded-xl text-center border border-dashed border-slate-200">No skills added yet.</p>
                      )}
                    </div>
                  </div>
                  <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                    <Button onClick={() => setViewUser(null)} variant="secondary" className="font-semibold">Close</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Identities Directory Grid Component Layout */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-bold tracking-wider uppercase text-slate-700">Registered Students</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Filter and query student records.</p>
                </div>
                <div className="relative w-full sm:w-80">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by name, email, or university..."
                    value={searchUserTerm}
                    onChange={(e) => setSearchUserTerm(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm bg-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all shadow-inner"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/70">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Name</th>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Email</th>
                      <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Profile Status</th>
                      <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredUsers.map(u => {
                      const isComplete = u.profile && u.profile.university && u.profile.degree;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60 transition-colors group">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{u.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">{u.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {isComplete ? (
                              <span className="text-emerald-600 font-bold flex items-center gap-1.5 text-xs uppercase tracking-wider">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Completed
                              </span>
                            ) : (
                              <span className="text-amber-600 font-bold flex items-center gap-1.5 text-xs uppercase tracking-wider">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Incomplete
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                            <button
                              onClick={() => setViewUser(u)}
                              className="text-blue-600 hover:text-blue-900 font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              View <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-center text-sm font-medium text-slate-400">
                          {searchUserTerm ? 'No students match your search.' : 'No students registered yet.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};