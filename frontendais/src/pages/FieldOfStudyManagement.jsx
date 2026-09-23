import React, { useState } from 'react';
import { Plus, Edit3, Trash2, X, Search } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import api from '../lib/axios';

export const FieldOfStudyManagement = ({ fields, onRefresh, setError }) => {
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldCategory, setNewFieldCategory] = useState('');
  const [addingField, setAddingField] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Add Field Handler
  const handleAddField = async (e) => {
    e.preventDefault();
    if (!newFieldName.trim()) {
      return setError('Please provide a field of study name.');
    }

    setAddingField(true);
    setError('');
    try {
      await api.post('/fields-of-study', {
        name: newFieldName.trim(),
        category: newFieldCategory.trim(),
      });
      setNewFieldName('');
      setNewFieldCategory('');
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add new field of study.');
    } finally {
      setAddingField(false);
    }
  };

  // Delete Field Handler
  const handleDeleteField = async (field) => {
    if (!window.confirm(`Are you sure you want to delete ${field.name}?`)) return;
    try {
      await api.delete(`/fields-of-study/${field.id}`);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete field of study.');
    }
  };

  // Update Field Handler
  const handleUpdateField = async (e) => {
    e.preventDefault();
    if (!editingField.name.trim()) {
      return setError('Please complete the field name.');
    }

    try {
      await api.put(`/fields-of-study/${editingField.id}`, {
        name: editingField.name,
        category: editingField.category,
      });
      setEditingField(null);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update field of study details.');
    }
  };

  // Categories list
  const categories = ['All', ...Array.from(new Set(fields.map((f) => f.category || 'Uncategorized')))];

  // Filtered fields based on search & category
  const filteredFields = fields.filter((field) => {
    const matchesSearch = field.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || (field.category || 'Uncategorized') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
      {/* Creation Form Section */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-white/80 backdrop-blur-2xl border border-white/60 p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30">
              <Plus className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">Add New Field of Study</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Standardize academic fields for intelligent AI matching.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAddField} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <Input
              id="field_name"
              label="Field of Study Name"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
              placeholder="e.g. Computer Science, Accounting"
            />
          </div>
          <div className="md:col-span-4">
            <Input
              id="field_category"
              label="Category (Optional)"
              value={newFieldCategory}
              onChange={(e) => setNewFieldCategory(e.target.value)}
              placeholder="e.g. STEM, Business"
            />
          </div>
          <div className="md:col-span-3">
            <Button
              type="submit"
              isLoading={addingField}
              className="w-full h-11 font-bold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Create Field
            </Button>
          </div>
        </form>
      </div>

      {/* Table & Control Section */}
      <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Table Filters Header */}
        <div className="relative z-10 p-6 sm:p-8 border-b border-slate-100/50 bg-slate-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-black tracking-tight text-slate-900">Fields of Study Inventory</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Manage standardized fields for user profiles and opportunities.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search field..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all w-48 sm:w-64"
              />
            </div>

            {/* Category Dropdown Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2.5 text-sm border border-slate-200/80 rounded-xl bg-white/60 backdrop-blur-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all cursor-pointer"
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
                <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Field Name</th>
                <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50 bg-transparent">
              {filteredFields.map((field) => (
                <tr
                  key={field.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-slate-800">
                    {field.name}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm font-medium">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-indigo-50/80 text-indigo-700 text-xs font-bold border border-indigo-100/50">
                      {field.category || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-right text-sm">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditingField(field)}
                        className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all cursor-pointer hover:shadow-sm"
                        title="Edit Field"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteField(field)}
                        className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer hover:shadow-sm"
                        title="Delete Field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFields.length === 0 && (
                <tr>
                  <td colSpan="3" className="px-6 py-12 text-center text-sm text-slate-400 font-medium">
                    No matching fields found in database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal Window */}
      {editingField && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[2rem] p-6 sm:p-8 w-full max-w-md shadow-2xl border border-white/60 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Edit Field of Study</h3>
                <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Update Category Data</p>
              </div>
              <button
                onClick={() => setEditingField(null)}
                className="h-9 w-9 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>

            <form onSubmit={handleUpdateField} className="space-y-4">
              <Input
                id="edit_field_name"
                label="Field Title"
                value={editingField.name}
                onChange={(e) => setEditingField({ ...editingField, name: e.target.value })}
              />
              <Input
                id="edit_field_category"
                label="Category"
                value={editingField.category || ''}
                onChange={(e) => setEditingField({ ...editingField, category: e.target.value })}
              />

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-200/60 mt-6">
                <Button type="button" variant="secondary" onClick={() => setEditingField(null)} className="rounded-xl font-bold px-6">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 shadow-md shadow-indigo-500/20 transition-all hover:scale-[1.02]">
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
