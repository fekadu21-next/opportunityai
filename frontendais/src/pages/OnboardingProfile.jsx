import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Globe,
  ArrowRight,
  BookOpen,
  Award,
  Calendar,
  Sparkles,
  Search,
  Check,
  ChevronDown,
  Building,
  UserCheck
} from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

const CURRENT_STATUS_OPTIONS = [
  { value: 'Currently studying', label: 'Currently studying', desc: 'Enrolled in an undergraduate or graduate program' },
  { value: 'Recently graduated', label: 'Recently graduated', desc: 'Completed degree within the last 1–2 years' },
  { value: 'Graduated and working', label: 'Graduated and working', desc: 'Employed and exploring career advancements' },
  { value: 'Not currently studying', label: 'Not currently studying', desc: 'Gap year, self-learning, or career transitioning' },
];

const DEGREE_OPTIONS = [
  "Bachelor's Degree",
  "Master's Degree",
  "PhD / Doctorate",
  "Associate Degree / Diploma",
  "High School / Pre-College",
  "Self-Taught / Other"
];

const ENGLISH_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Fluent",
  "Native"
];

export const OnboardingProfile = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    country_id: '',
    current_status: 'Currently studying',
    university: '',
    degree: "Bachelor's Degree",
    field_of_study_id: '',
    field_of_study: '',
    gpa: '',
    graduation_year: new Date().getFullYear().toString(),
    english_level: 'Advanced',
    bio: ''
  });

  const [countries, setCountries] = useState([]);
  const [fieldsOfStudy, setFieldsOfStudy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Dropdown search states
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [fieldSearch, setFieldSearch] = useState('');
  const [showFieldDropdown, setShowFieldDropdown] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, countriesRes, fieldsRes] = await Promise.all([
          api.get('/profile').catch(() => ({ data: { data: null } })),
          api.get('/countries'),
          api.get('/fields-of-study')
        ]);

        if (countriesRes.data?.data) {
          setCountries(countriesRes.data.data);
        }
        if (fieldsRes.data) {
          setFieldsOfStudy(fieldsRes.data);
        }

        const p = profileRes.data?.data;
        if (p) {
          setFormData({
            country_id: p.country_id || p.country?.id || '',
            current_status: p.current_status || 'Currently studying',
            university: p.university || '',
            degree: p.degree || "Bachelor's Degree",
            field_of_study_id: p.field_of_study_id || '',
            field_of_study: p.field_of_study || '',
            gpa: p.gpa || '',
            graduation_year: p.graduation_year || new Date().getFullYear().toString(),
            english_level: p.english_level || 'Advanced',
            bio: p.bio || ''
          });

          if (p.country?.name) {
            setCountrySearch(p.country.name);
          } else if (p.country_id && countriesRes.data?.data) {
            const found = countriesRes.data.data.find((c) => c.id === p.country_id);
            if (found) setCountrySearch(found.name);
          }

          if (p.field_of_study) {
            setFieldSearch(p.field_of_study);
          } else if (p.field_of_study_id && fieldsRes.data) {
            const foundF = fieldsRes.data.find((f) => f.id === p.field_of_study_id);
            if (foundF) setFieldSearch(foundF.name);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleCountrySelect = (c) => {
    setFormData((prev) => ({ ...prev, country_id: c.id }));
    setCountrySearch(c.name);
    setShowCountryDropdown(false);
  };

  const handleFieldSelect = (f) => {
    setFormData((prev) => ({
      ...prev,
      field_of_study_id: f.id,
      field_of_study: f.name
    }));
    setFieldSearch(f.name);
    setShowFieldDropdown(false);
  };

  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const filteredFields = fieldsOfStudy.filter((f) =>
    f.name.toLowerCase().includes(fieldSearch.toLowerCase()) ||
    (f.category && f.category.toLowerCase().includes(fieldSearch.toLowerCase()))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        ...formData,
        gpa: formData.gpa ? parseFloat(formData.gpa) : null,
        graduation_year: formData.graduation_year ? parseInt(formData.graduation_year, 10) : null,
        field_of_study: fieldSearch || formData.field_of_study,
      };

      await api.put('/profile', payload);
      navigate('/onboarding/skills');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile. Please review the fields.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* FULL-WIDTH HERO STEPPER HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-10 text-white shadow-2xl shadow-slate-950/20 border border-slate-900">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2 max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-300 border border-blue-500/30">
                <Sparkles className="h-3.5 w-3.5 fill-blue-300" /> Step 1 of 3 · Eligibility Ingestion
              </span>
              <span className="text-xs font-semibold text-slate-400">Profile Onboarding</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Tell us about yourself
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              Your education, current degree standing, and location help our scoring engine calibrate strict eligibility criteria for local and global opportunities.
            </p>
          </div>

          {/* Stepper Visual Badges */}
          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center bg-white/5 border border-white/10 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-500/40 ring-2 ring-blue-400/50">
              1
            </div>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-slate-700" />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-slate-400">
              2
            </div>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-slate-700" />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-slate-400">
              3
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-medium">Step 1 Progress:</span>
            <span className="font-extrabold text-blue-400">33% Completed</span>
          </div>
          <div className="w-full sm:w-80 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: '33%' }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-700 border border-red-200 shadow-sm animate-in fade-in">
          <span>{error}</span>
        </div>
      )}

      {/* FULL-WIDTH CARD FORM */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* SECTION 1: CURRENT STATUS CARDS (4 COLUMNS ON WIDE SCREENS) */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-blue-600" /> Current Status
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CURRENT_STATUS_OPTIONS.map((status) => {
                const isSelected = formData.current_status === status.value;
                return (
                  <div
                    key={status.value}
                    onClick={() => setFormData({ ...formData, current_status: status.value })}
                    className={`group relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-[0.99] flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 shadow-md shadow-blue-500/10'
                        : 'border-slate-200/90 bg-white hover:border-blue-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className={`text-sm font-bold transition-colors ${isSelected ? 'text-blue-900 font-black' : 'text-slate-900 group-hover:text-blue-700'}`}>
                          {status.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{status.desc}</p>
                      </div>
                      <div className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                        isSelected ? 'border-blue-600 bg-blue-600 text-white shadow-sm' : 'border-slate-300 group-hover:border-blue-400'
                      }`}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: LOCATION & CITIZENSHIP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Country Selector */}
            <div className="relative">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-blue-600" /> Country of Residence / Citizenship
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Select or search country..."
                  value={countrySearch}
                  onFocus={() => setShowCountryDropdown(true)}
                  onChange={(e) => {
                    setCountrySearch(e.target.value);
                    setShowCountryDropdown(true);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              {showCountryDropdown && (
                <div className="absolute z-30 mt-1.5 max-h-56 w-full overflow-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-2xl animate-in fade-in">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleCountrySelect(c)}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                      >
                        <span>{c.name}</span>
                        {formData.country_id === c.id && <Check className="h-3.5 w-3.5 text-blue-600" />}
                      </button>
                    ))
                  ) : (
                    <p className="px-4 py-2 text-xs text-slate-400">No matching country found</p>
                  )}
                </div>
              )}
            </div>

            {/* University / Institution */}
            <div>
              <Input
                id="university"
                label="Current or Most Recent University / Institution"
                placeholder="e.g. Addis Ababa University, Harvard, etc."
                icon={Building}
                required
                value={formData.university}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* SECTION 3: ACADEMIC DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Degree Level */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-blue-600" /> Academic Degree / Level
              </label>
              <select
                id="degree"
                value={formData.degree}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer"
              >
                {DEGREE_OPTIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Field of Study (Dynamic from Database) */}
            <div className="relative">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-blue-600" /> Field of Study / Specialization
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Select or type field of study..."
                  value={fieldSearch}
                  onFocus={() => setShowFieldDropdown(true)}
                  onChange={(e) => {
                    setFieldSearch(e.target.value);
                    setShowFieldDropdown(true);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowFieldDropdown(!showFieldDropdown)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              {showFieldDropdown && (
                <div className="absolute z-30 mt-1.5 max-h-56 w-full overflow-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-2xl animate-in fade-in">
                  {filteredFields.length > 0 ? (
                    filteredFields.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleFieldSelect(f)}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                      >
                        <div>
                          <span>{f.name}</span>
                          {f.category && (
                            <span className="ml-2 text-[10px] text-slate-400 font-normal">({f.category})</span>
                          )}
                        </div>
                        {formData.field_of_study_id === f.id && <Check className="h-3.5 w-3.5 text-blue-600" />}
                      </button>
                    ))
                  ) : (
                    <div className="p-3 text-xs text-slate-500">
                      <span>"{fieldSearch}" will be saved as custom field</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* SECTION 4: GPA, GRADUATION & ENGLISH */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <Input
                id="gpa"
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                label="GPA (0.00 – 4.00, Optional)"
                placeholder="e.g. 3.75"
                icon={Award}
                value={formData.gpa}
                onChange={handleChange}
              />
            </div>

            <div>
              <Input
                id="graduation_year"
                type="number"
                min="1950"
                max="2035"
                label="Graduation Year"
                placeholder="e.g. 2026"
                icon={Calendar}
                required
                value={formData.graduation_year}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                English Proficiency
              </label>
              <select
                id="english_level"
                value={formData.english_level}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer"
              >
                {ENGLISH_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex justify-end pt-6 border-t border-slate-100">
            <Button
              type="submit"
              isLoading={saving}
              className="py-3.5 px-8 text-sm font-bold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 transition-all"
              icon={ArrowRight}
            >
              Continue to Skills (Step 2 of 3)
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
