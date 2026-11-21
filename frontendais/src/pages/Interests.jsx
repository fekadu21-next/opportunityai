import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Sparkles, GraduationCap, Briefcase, Globe2, BookOpen, Trophy } from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';

const INTEREST_OPTIONS = [
  { id: 'Scholarships', label: 'Scholarships', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  { id: 'Internships', label: 'Internships', icon: Globe2, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  { id: 'Jobs', label: 'Jobs', icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  { id: 'Training', label: 'Training Programs', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  { id: 'Competitions', label: 'Competitions', icon: Trophy, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
];

export const Interests = () => {
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        if (res.data.data?.interests) {
          setSelectedInterests(res.data.data.interests);
        }
      } catch (err) {
        console.error(err);
        // It's okay if profile fails, we just start with empty selection
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const toggleInterest = (id) => {
    setSelectedInterests(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    try {
      await api.put('/profile', { interests: selectedInterests });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save interests.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 stroke-[2.2]" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">Loading Preferences</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 border border-slate-200/60 bg-white hover:bg-slate-50 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" /> Back to Skills
        </button>
      </div>

      <div className="bg-white border border-slate-200/80 p-6 sm:p-8 rounded-3xl shadow-sm relative overflow-hidden group">
        <div className="flex items-start gap-4 mb-8 pb-6 border-b border-slate-100">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Sparkles className="h-6 w-6 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Which opportunities are you interested in?</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Select all that apply</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-red-50/70 p-4 text-sm font-medium text-red-700 border border-red-200/60 backdrop-blur-sm animate-in slide-in-from-top-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {INTEREST_OPTIONS.map((option) => {
              const isSelected = selectedInterests.includes(option.id);
              const Icon = option.icon;
              return (
                <div
                  key={option.id}
                  onClick={() => toggleInterest(option.id)}
                  className={`relative flex flex-col items-center justify-center p-6 rounded-2xl cursor-pointer transition-all duration-200 border-2 ${
                    isSelected 
                      ? `${option.border} ${option.bg} shadow-md` 
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`flex h-14 w-14 items-center justify-center rounded-full mb-4 ${isSelected ? 'bg-white shadow-sm' : option.bg} ${option.color}`}>
                    <Icon className="h-7 w-7 stroke-[2]" />
                  </div>
                  <span className={`text-lg font-bold ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>
                    {option.label}
                  </span>
                  <div className={`absolute top-4 right-4 h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-blue-600 border-blue-600' : 'border-slate-300'
                  }`}>
                    {isSelected && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" isLoading={saving}>
              <Save className="mr-2 h-4 w-4 stroke-[2.2]" /> Save & Finish
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
