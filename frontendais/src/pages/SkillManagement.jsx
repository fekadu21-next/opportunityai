import React, { useState } from 'react';
import { Plus, Settings, Edit3, Power, X, Check, Search, Filter } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import api from '../lib/axios';

export const SkillManagement = ({ skills, onRefresh, setError }) => {
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Add Skill Handler
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newSkillCategory.trim()) {
      return setError('Please fill in both the skill name and category.');
    }

    setAddingSkill(true);
    setError('');
    try {
      await api.post('/skills', {
        name: newSkillName.trim(),
        category: newSkillCategory.trim(),
      });
      setNewSkillName('');
      setNewSkillCategory('');
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add new skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  // Toggle Status Handler
  const handleToggleSkillActive = async (skill) => {
    try {
      await api.put(`/skills/${skill.id}`, {
        is_active: !skill.is_active,
      });
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update skill status.');
    }
  };

  // Update Skill Handler
  const handleUpdateSkill = async (e) => {
    e.preventDefault();
    if (!editingSkill.name.trim() || !editingSkill.category.trim()) {
      return setError('Please complete all skill fields.');
    }

    try {
      await api.put(`/skills/${editingSkill.id}`, {
        name: editingSkill.name,
        category: editingSkill.category,
      });
      setEditingSkill(null);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update skill details.');
    }
  };

  // Categories list
  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category || 'Uncategorized')))];

  // Filtered skills based on search & category
  const filteredSkills = skills.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
      {/* Skill Creation Form Section */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-white/80 backdrop-blur-2xl border border-white/60 p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30">
              <Plus className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">Add New Global Skill</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Expand the platform competency database for student selection.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAddSkill} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <Input
              id="skill_name"
              label="Skill Title"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g. TypeScript, Cloud Architecture"
            />
          </div>
          <div className="md:col-span-4">
            <Input
              id="skill_category"
              label="Category"
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              placeholder="e.g. Software Engineering"
            />
          </div>
          <div className="md:col-span-3">
            <Button
              type="submit"
              isLoading={addingSkill}
              className="w-full h-11 font-bold text-sm bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Add Skill
            </Button>
          </div>
        </form>
      </div>

      {/* Skills Table & Control Section */}
      <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

        {/* Table Filters Header */}
        <div className="relative z-10 p-6 sm:p-8 border-b border-slate-100/50 bg-slate-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-black tracking-tight text-slate-900">Global Skills Inventory</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Manage visibility and status across the platform.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all w-48 sm:w-64"
              />
            </div>

            {/* Category Dropdown Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2.5 text-sm border border-slate-200/80 rounded-xl bg-white/60 backdrop-blur-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all cursor-pointer"
              >
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto relative z-10">
          <table className="min-w-full divide-y divide-slate-100/50">
            <thead className="bg-slate-50/40">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Skill Name</th>
                <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50 bg-transparent">
              {filteredSkills.map((skill) => (
                <tr
                  key={skill.id}
                  className={`hover:bg-slate-50/70 transition-colors ${!skill.is_active ? 'bg-slate-50/40 text-slate-400' : ''
                    }`}
                >
                  <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-slate-800">
                    {skill.name}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm font-medium">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-blue-50/80 text-blue-700 text-xs font-bold border border-blue-100/50">
                      {skill.category || 'General'}
                    </span>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${skill.is_active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-100 text-slate-500 border-slate-200 shadow-sm'
                        }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${skill.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {skill.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-right text-sm">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditingSkill(skill)}
                        className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer hover:shadow-sm"
                        title="Edit Skill"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleSkillActive(skill)}
                        className={`p-2.5 rounded-xl transition-all cursor-pointer hover:shadow-sm ${skill.is_active
                          ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                          : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                        title={skill.is_active ? 'Deactivate Skill' : 'Activate Skill'}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSkills.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-sm text-slate-400 font-medium">
                    No matching skills found in database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Skill Modal Window */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[2rem] p-6 sm:p-8 w-full max-w-md shadow-2xl border border-white/60 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Edit Skill</h3>
                <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Update Skill Data</p>
              </div>
              <button
                onClick={() => setEditingSkill(null)}
                className="h-9 w-9 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>

            <form onSubmit={handleUpdateSkill} className="space-y-4">
              <Input
                id="edit_skill_name"
                label="Skill Title"
                value={editingSkill.name}
                onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
              />
              <Input
                id="edit_skill_category"
                label="Category"
                value={editingSkill.category}
                onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
              />

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-200/60 mt-6">
                <Button type="button" variant="secondary" onClick={() => setEditingSkill(null)} className="rounded-xl font-bold px-6">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02]">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};