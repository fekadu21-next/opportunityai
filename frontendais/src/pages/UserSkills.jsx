import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Loader2, BookOpen, Sparkles, Award } from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';

export const UserSkills = () => {
  const [globalSkills, setGlobalSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSkill, setSelectedSkill] = useState('');
  const [proficiency, setProficiency] = useState('Beginner');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [skillsRes, userSkillsRes] = await Promise.all([
        api.get('/skills'),
        api.get('/user-skills')
      ]);
      setGlobalSkills(skillsRes.data.data || []);
      setUserSkills(userSkillsRes.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load skills data.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!selectedSkill) return setError('Please select a skill');

    setAdding(true);
    setError('');
    try {
      await api.post('/user-skills', {
        skill_id: selectedSkill,
        proficiency_level: proficiency
      });
      setSelectedSkill('');
      setProficiency('Beginner');
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add skill.');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/user-skills/${id}`);
      setUserSkills(userSkills.filter(us => us.id !== id));
    } catch (err) {
      console.error(err);
      setError('Failed to remove skill.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 stroke-[2.2]" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">Loading Competency Matrices</p>
        </div>
      </div>
    );
  }

  // Filter out skills the user already has
  const availableSkills = globalSkills.filter(
    gs => !userSkills.find(us => us.skill.id === gs.id)
  );

  return (
    <div className="w-full mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-in fade-in duration-300">

      {/* Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 border border-slate-200/60 bg-white hover:bg-slate-50 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" /> Back to Dashboard
        </button>
      </div>

      {/* Main Container Panel */}
      <div className="bg-white border border-slate-200/80 p-6 sm:p-8 rounded-3xl shadow-sm relative overflow-hidden group">

        {/* Component Title Context Header */}
        <div className="flex items-start gap-4 mb-8 pb-6 border-b border-slate-100">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <BookOpen className="h-6 w-6 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Manage Your Skills</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Competency & Endorsement Profile</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-red-50/70 p-4 text-sm font-medium text-red-700 border border-red-200/60 backdrop-blur-sm animate-in slide-in-from-top-2">
            {error}
          </div>
        )}

        {/* Custom Modern Form Block */}
        <form onSubmit={handleAddSkill} className="flex flex-col md:flex-row gap-4 items-stretch md:items-end bg-slate-50/70 p-5 rounded-2xl border border-slate-200/60 backdrop-blur-sm mb-10">
          <div className="flex-1 min-w-0">
            <label htmlFor="skill" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Select Skill</label>
            <div className="relative">
              <select
                id="skill"
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
              >
                <option value="">-- Choose a skill --</option>
                {availableSkills.map(skill => (
                  <option key={skill.id} value={skill.id}>{skill.name} ({skill.category?.name})</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <Sparkles className="h-4 w-4 stroke-[2]" />
              </div>
            </div>
          </div>

          <div className="w-full md:w-52 shrink-0">
            <label htmlFor="proficiency" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Proficiency</label>
            <div className="relative">
              <select
                id="proficiency"
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <Award className="h-4 w-4 stroke-[2]" />
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-end">
            <Button type="submit" isLoading={adding} className="w-full h-11 md:w-auto">
              <Plus className="mr-1.5 h-4 w-4 stroke-[2.5]" /> Add
            </Button>
          </div>
        </form>

        {/* Current Active User Skills Feed */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-700">Your Current Skills</h3>
          {userSkills.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm font-medium text-slate-400">You haven't added any skills yet.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-1">
              {userSkills.map(us => (
                <div
                  key={us.id}
                  className="flex items-center justify-between bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-slate-300 transition-all duration-200 group/card"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 group-hover/card:bg-blue-600 group-hover/card:text-white transition-colors duration-200">
                      <Award className="h-4 w-4 stroke-[2.2]" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900 tracking-tight">{us.skill.name}</p>
                      <p className="text-xs font-semibold text-slate-400 mt-0.5">
                        {us.skill.category?.name} <span className="text-slate-300 mx-1.5">•</span> <span className="text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">{us.proficiency_level}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(us.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-100 transition-all active:scale-95 cursor-pointer"
                    title="Remove skill"
                  >
                    <Trash2 className="h-4 w-4 stroke-[2]" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Next Step Action */}
        <div className="mt-10 flex justify-end pt-6 border-t border-slate-100">
          <Button onClick={() => navigate('/interests')} className="flex items-center gap-2">
            Next: Interests <Sparkles className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};