import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Globe, Sparkles, BookOpen, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const ProfileComplete = () => {
  const [formData, setFormData] = useState({
    country_id: '',
    university: '',
    degree: '',
    field_of_study_id: '',
    years_of_experience: '',
    certifications: '',
    portfolio_urls: '',
    gpa: '',
    graduation_year: '',
    english_level: '',
    bio: ''
  });
  const [countries, setCountries] = useState([]);
  const [fieldsOfStudy, setFieldsOfStudy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, countriesRes, fieldsRes] = await Promise.all([
          api.get('/profile'),
          api.get('/countries'),
          api.get('/fields-of-study')
        ]);

        const p = profileRes.data.data;
        if (countriesRes.data?.data) {
          setCountries(countriesRes.data.data);
        }
        if (fieldsRes.data) {
          setFieldsOfStudy(fieldsRes.data);
        }

        if (p) {
          setFormData({
            country_id: p.country?.id || '',
            university: p.university || '',
            degree: p.degree || '',
            field_of_study_id: p.field_of_study_id || '',
            years_of_experience: p.years_of_experience || '',
            certifications: Array.isArray(p.certifications) ? p.certifications.join(', ') : '',
            portfolio_urls: Array.isArray(p.portfolio_urls) ? p.portfolio_urls.join(', ') : '',
            gpa: p.gpa || '',
            graduation_year: p.graduation_year || '',
            english_level: p.english_level || '',
            bio: p.bio || ''
          });
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const formattedData = {
      ...formData,
      years_of_experience: formData.years_of_experience ? parseInt(formData.years_of_experience) : null,
      gpa: formData.gpa ? parseFloat(formData.gpa) : null,
      graduation_year: formData.graduation_year ? parseInt(formData.graduation_year) : null,
      certifications: formData.certifications ? formData.certifications.split(',').map(s => s.trim()).filter(Boolean) : [],
      portfolio_urls: formData.portfolio_urls ? formData.portfolio_urls.split(',').map(s => s.trim()).filter(Boolean) : []
    };

    try {
      await api.put('/profile', formattedData);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile. Please verify your details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 stroke-[2.2]" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">Loading Profile Matrices</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 space-y-6 animate-in fade-in duration-300">

      {/* Dynamic Navigation Row */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer shadow-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" /> Back
        </button>
      </div>

      {/* Primary Structural Panel Form Container */}
      <div className="bg-white border border-slate-200/90 p-6 sm:p-10 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">

        {/* Subtle Form Context Header Accent Branding */}
        <div className="flex items-start gap-4 mb-8 pb-6 border-b border-slate-100">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
            <GraduationCap className="h-7 w-7 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Complete Your Profile</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">Academic Verification Parameters</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-red-50/80 p-4 text-sm font-medium text-red-700 border border-red-200 backdrop-blur-sm animate-in slide-in-from-top-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Input id="university" label="University" value={formData.university} onChange={handleChange} placeholder="e.g. Harvard University" />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="degree" className="text-xs font-bold uppercase tracking-wider text-slate-700">Degree</label>
              <div className="relative">
                <select
                  id="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="">Select Degree</option>
                  <option value="Bachelor">Bachelor</option>
                  <option value="Master">Master</option>
                  <option value="PhD">PhD</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                  <GraduationCap className="h-4 w-4 stroke-[2]" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="field_of_study_id" className="text-xs font-bold uppercase tracking-wider text-slate-700">Field of Study</label>
              <div className="relative">
                <select
                  id="field_of_study_id"
                  value={formData.field_of_study_id}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="">Select Field of Study</option>
                  {fieldsOfStudy.map(f => (
                    <option key={f.id} value={f.id}>{f.name} {f.category ? `(${f.category})` : ''}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                  <BookOpen className="h-4 w-4 stroke-[2]" />
                </div>
              </div>
            </div>
            <Input id="gpa" label="GPA (0.0 - 4.0)" type="number" step="0.01" min="0" max="4" value={formData.gpa} onChange={handleChange} />
            <Input id="graduation_year" label="Graduation Year" type="number" value={formData.graduation_year} onChange={handleChange} />

            {/* Native Modern Dropdown Selector Layer */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="english_level" className="text-xs font-bold uppercase tracking-wider text-slate-700">English Level</label>
              <div className="relative">
                <select
                  id="english_level"
                  value={formData.english_level}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="">Select Level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Fluent">Fluent</option>
                  <option value="Native">Native</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                  <BookOpen className="h-4 w-4 stroke-[2]" />
                </div>
              </div>
            </div>

            <Input id="years_of_experience" label="Years of Experience (Optional)" type="number" min="0" value={formData.years_of_experience} onChange={handleChange} placeholder="e.g. 2" />
            <Input id="certifications" label="Certifications (Optional, comma separated)" value={formData.certifications} onChange={handleChange} placeholder="e.g. AWS Certified, PMP" />
            <Input id="portfolio_urls" label="Portfolio URLs (Optional, comma separated)" value={formData.portfolio_urls} onChange={handleChange} placeholder="e.g. github.com/user, dribbble.com/user" />

            {/* Search Combobox Dropdown Component Layer */}
            <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3 relative">
              <label htmlFor="country_id" className="text-xs font-bold uppercase tracking-wider text-slate-700">Country</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={countries.find(c => c.id == formData.country_id)?.name || "Search and select country..."}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                  value={showCountryDropdown ? countrySearch : (countries.find(c => c.id == formData.country_id)?.name || '')}
                  onChange={(e) => {
                    setCountrySearch(e.target.value);
                    if (!showCountryDropdown) setShowCountryDropdown(true);
                  }}
                  onFocus={() => {
                    setShowCountryDropdown(true);
                    setCountrySearch('');
                  }}
                  onBlur={() => setTimeout(() => setShowCountryDropdown(false), 200)}
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Globe className="h-4 w-4 stroke-[2]" />
                </div>

                {showCountryDropdown && (
                  <ul className="absolute z-30 mt-1.5 w-full max-h-60 overflow-auto rounded-xl bg-white p-1 text-sm shadow-xl border border-slate-200 ring-1 ring-black/5 focus:outline-none animate-in fade-in duration-100">
                    {countries
                      .filter(c => c.name.toLowerCase().includes((countrySearch || '').toLowerCase()))
                      .map((c) => (
                        <li
                          key={c.id}
                          className="relative cursor-pointer select-none py-2.5 px-3.5 font-semibold text-slate-700 hover:text-blue-700 rounded-lg hover:bg-blue-50/70 transition-colors"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setFormData({ ...formData, country_id: c.id });
                            setCountrySearch('');
                            setShowCountryDropdown(false);
                          }}
                        >
                          {c.name} <span className="text-xs font-bold text-slate-400 ml-1">({c.code})</span>
                        </li>
                      ))}
                    {countries.filter(c => c.name.toLowerCase().includes((countrySearch || '').toLowerCase())).length === 0 && (
                      <li className="relative cursor-default select-none py-2.5 px-3.5 text-xs font-medium text-slate-400">
                        No countries found.
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </div>

            {/* Custom Modernized Bio Container Elements */}
            <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
              <label htmlFor="bio" className="text-xs font-bold uppercase tracking-wider text-slate-700">Bio / About Me</label>
              <textarea
                id="bio"
                rows="4"
                value={formData.bio}
                onChange={handleChange}
                className="w-full p-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none placeholder:text-slate-400 placeholder:font-medium shadow-sm"
                placeholder="Tell us a little bit about yourself..."
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" isLoading={saving} className="py-3 px-8 text-sm font-bold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:scale-95 transition-all">
              <Save className="mr-2 h-4 w-4 stroke-[2.2]" /> Save Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};