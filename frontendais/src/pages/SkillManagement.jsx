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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-300">

      {/* Skill Creation Form Section */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Add New Global Skill</h2>
            <p className="text-xs text-slate-500">Expand the platform competency database for student selection.</p>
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
              className="w-full h-11 font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-500/10 transition-all"
            >
              Add Skill
            </Button>
          </div>
        </form>
      </div>

      {/* Skills Table & Control Section */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">

        {/* Table Filters Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Global Skills Inventory</h3>
            <p className="text-xs text-slate-500">Manage visibility and status across the platform.</p>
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
                className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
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
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Skill Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredSkills.map((skill) => (
                <tr
                  key={skill.id}
                  className={`hover:bg-slate-50/70 transition-colors ${!skill.is_active ? 'bg-slate-50/40 text-slate-400' : ''
                    }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                    {skill.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs">
                      {skill.category || 'General'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${skill.is_active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${skill.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {skill.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => setEditingSkill(skill)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Skill"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleSkillActive(skill)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${skill.is_active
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Edit Skill</h3>
              <button
                onClick={() => setEditingSkill(null)}
                className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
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

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => setEditingSkill(null)} className="rounded-xl font-semibold">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white">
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