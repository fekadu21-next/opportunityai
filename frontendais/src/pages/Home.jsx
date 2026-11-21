import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Search,
  GraduationCap,
  Briefcase,
  Award,
  Building2,
  ArrowUpRight,
  Zap,
  Check,
  Trophy,
  BookOpen,
  Globe2,
  Layers,
  MapPin,
  Calendar,
  ShieldCheck,
  TrendingUp,
  Cpu,
  CheckCircle2,
  Compass,
  Star,
  Mail,
  Phone,
  Send,
  MessageSquare,
  Clock
} from 'lucide-react';

export const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentOppIndex, setCurrentOppIndex] = useState(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: 'general', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [activeEngineStep, setActiveEngineStep] = useState(0);
  const navigate = useNavigate();

  const opportunityRotatingList = [
    'Scholarships',
    'Internships',
    'Career Jobs',
    'Training Programs',
    'Competitions & Hackathons'
  ];

  // Moving text effect rotating through the 5 opportunities
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentOppIndex((prev) => (prev + 1) % opportunityRotatingList.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [opportunityRotatingList.length]);

  const handleSearch = (e) => {
    e?.preventDefault();
    const query = searchQuery.trim();
    const catParam = selectedCategory !== 'all' ? `category=${selectedCategory}` : '';
    const qParam = query ? `q=${encodeURIComponent(query)}` : '';
    const params = [qParam, catParam].filter(Boolean).join('&');

    navigate(params ? `/search?${params}` : '/search');
  };

  const handleQuickPrompt = (prompt, cat = 'all') => {
    setSearchQuery(prompt);
    if (cat !== 'all') setSelectedCategory(cat);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setTimeout(() => {
      setContactForm({ name: '', email: '', subject: 'general', message: '' });
      setContactSent(false);
    }, 4000);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fafcff] dark:bg-slate-950 text-slate-800 dark:text-slate-100 selection:bg-blue-500/20">

      {/* =========================================================
          HERO SECTION: FULL-WIDTH HERO.JPG BACKGROUND DIRECTLY NEXT TO NAVBAR
          ALL TEXTS & EFFECTS OVERLAID OVER THE IMAGE
          SEARCH BAR POSITIONED RIGHT BELOW THE HERO TEXTS
      ========================================================= */}
      {/* =========================================================
          1. HERO SECTION: FULL-WIDTH HERO.JPG BACKGROUND (CLEAN & NATURAL)
          OVERLAID WITH MOVING OPPORTUNITY TEXT & 5 OPPORTUNITY PILLS
      ========================================================= */}
      <div className="relative w-full overflow-hidden bg-slate-950">

        {/* Full-bleed Hero Image Banner */}
        <div className="relative w-full min-h-[420px] sm:min-h-[460px] lg:min-h-[500px] flex flex-col justify-center items-center px-4 py-12 sm:px-6 lg:px-8">

          {/* Clean, Natural Hero Image (hero.jpg from public/) */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
            <img
              src="/hero.jpg"
              alt="OpportunityAI Global Network"
              className="w-full h-full object-cover object-center"
            />
            {/* Subtle, natural contrast overlay so the lake, mountains, and digital tree stay visible */}
            <div className="absolute inset-0 bg-slate-950/45" />
          </div>

          {/* Overlaid Content: Moving Text + 5 Opportunity Lists */}
          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center space-y-4">

            {/* Main Headline with Smooth Moving Text Effect */}
            <h1 className="text-3xl font-black leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
              Discover Global & Local{' '}
              <span className="inline-block transition-all duration-300 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-200">
                {opportunityRotatingList[currentOppIndex]}
              </span>
            </h1>

            {/* Concise Subtitle about Opportunities */}
            <p className="max-w-2xl text-sm sm:text-base font-medium leading-relaxed text-slate-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              Explore thousands of verified opportunities mapped directly to your academic discipline and career path.
            </p>

            {/* The Five Opportunity Lists Pills overlaid on the hero image */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-3">
              {[
                { label: 'Scholarships', icon: GraduationCap, targetId: 'scholarships-card' },
                { label: 'Internships', icon: Globe2, targetId: 'internships-card' },
                { label: 'Jobs', icon: Briefcase, targetId: 'jobs-card' },
                { label: 'Training Programs', icon: BookOpen, targetId: 'training-card' },
                { label: 'Competitions', icon: Trophy, targetId: 'competitions-card' },
              ].map((opp, idx) => {
                const Icon = opp.icon;
                return (
                  <a
                    key={idx}
                    href={`#${opp.targetId}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/75 hover:bg-blue-600 border border-white/20 hover:border-blue-400 text-white text-xs sm:text-sm font-bold backdrop-blur-md shadow-md transition-all cursor-pointer"
                  >
                    <Icon className="h-4 w-4 text-cyan-300" />
                    <span>{opp.label}</span>
                  </a>
                );
              })}
            </div>

          </div>

        </div>

      </div>

      {/* =========================================================
          2. SEARCH BAR SECTION: POSITIONED BELOW HERO ON CLEAN WHITE BACKGROUND
      ========================================================= */}
      <section className="relative w-full bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 py-10 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="mx-auto max-w-4xl space-y-4">

          {/* Category Filter Pills Above Search Input */}
          <div className="flex items-center justify-center flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Opportunities', icon: Layers },
              { id: 'scholarships', label: 'Scholarships', icon: GraduationCap },
              { id: 'internships', label: 'Internships', icon: Globe2 },
              { id: 'jobs', label: 'Jobs', icon: Briefcase },
              { id: 'training', label: 'Training Programs', icon: BookOpen },
              { id: 'competitions', label: 'Competitions', icon: Trophy },
            ].map((cat) => {
              const IconComponent = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-600'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                    }`}
                >
                  <IconComponent className="h-3.5 w-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Interactive Search Form */}
          <form
            onSubmit={handleSearch}
            className="relative w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900 p-2 shadow-sm transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:bg-white dark:focus-within:bg-slate-900"
          >
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex h-12 w-full flex-1 items-center gap-3 px-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                  <Search className="h-5 w-5 stroke-[2.2]" />
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by topic, keyword, or country (e.g. 'Cloud training', 'AI hackathon', 'Masters in Europe')..."
                  className="h-full w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white text-xs font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="group flex h-12 w-full sm:w-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-8 text-sm font-bold text-white shadow-md shadow-blue-600/30 transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span>Find Matches</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </form>

          {/* Popular Prompts / Suggested Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
              <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              Popular Prompts:
            </span>

            {[
              { label: 'DAAD Scholarship Germany', cat: 'scholarships' },
              { label: 'AWS Cloud & DevOps Training', cat: 'training' },
              { label: 'Microsoft Imagine Cup 2026', cat: 'competitions' },
              { label: 'Google SWE Internship', cat: 'internships' },
              { label: 'EAII AI Fellowship Ethiopia', cat: 'training' },
              { label: 'Remote Full-Stack Jobs', cat: 'jobs' },
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleQuickPrompt(chip.label, chip.cat)}
                className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900 px-3.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================
          3. METRICS & IMPACT STRIP
      ========================================================= */}
      <section className="relative border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 py-7">
        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 text-center md:grid-cols-4">
          {[
            { value: '12,500+', label: 'Verified Grants & Jobs', icon: ShieldCheck, color: 'text-blue-600' },
            { value: '140+', label: 'Countries Covered', icon: Globe2, color: 'text-indigo-600' },
            { value: '98.4%', label: 'Match Precision', icon: TrendingUp, color: 'text-emerald-600' },
            { value: '100% Free', label: 'For All Applicants', icon: Star, color: 'text-amber-500' },
          ].map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div key={idx} className="group rounded-2xl p-3 transition-all hover:bg-white dark:hover:bg-slate-800">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                  <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                    {metric.value}
                  </span>
                </div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {metric.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          4. LISTS OF OPPORTUNITIES IN CARDS (CARTS)
          SCHOLARSHIPS: 3 LEVELS (BACHELOR, MASTER, PHD)
          INTERNSHIPS, JOBS, TRAINING, COMPETITIONS: NATIONAL & INTERNATIONAL
      ========================================================= */}
      <section id="explore-domains" className="scroll-mt-24 relative px-4 py-20 sm:px-6 lg:px-8 bg-[#fafcff] dark:bg-slate-950">
        <div id="categories" className="scroll-mt-24"></div>
        <div className="relative mx-auto max-w-7xl space-y-12">

          <div className="mx-auto max-w-2xl text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              <Compass className="h-3.5 w-3.5" /> Opportunity Directory
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Explore Opportunities by Category
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Browse tailored opportunity verticals. Click any category to discover verified listings.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {/* 1. SCHOLARSHIPS CARD (WITH 3 LEVELS: BACHELOR, MASTER, PHD) */}
            <div
              id="scholarships-card"
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2 hover:border-blue-400 dark:hover:border-blue-500 active:scale-[0.99] transition-all duration-300 ease-out"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3.5 rounded-2xl border text-blue-600 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-900 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                    <GraduationCap className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Bachelor · Master · PhD
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  Scholarships
                </h3>

                <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                  Full tuition waivers, living stipends, and research funding for global undergraduate, master's, and doctoral programs.
                </p>

                {/* 3 Academic Levels for Scholarships: Bachelor, Master, PhD */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/scholarships/undergraduate"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    Bachelor
                  </Link>
                  <Link
                    to="/scholarships/master"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    Master
                  </Link>
                  <Link
                    to="/scholarships/phd"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    PhD
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  to="/scholarships"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Discover Scholarships</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* 2. INTERNSHIPS CARD (NATIONAL & INTERNATIONAL) */}
            <div
              id="internships-card"
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2 hover:border-indigo-400 dark:hover:border-indigo-500 active:scale-[0.99] transition-all duration-300 ease-out"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3.5 rounded-2xl border text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-900 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                    <Globe2 className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    National & Global
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                  Internships
                </h3>

                <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                  Paid industry placements, engineering apprenticeships, and summer research attachments with premier companies.
                </p>

                {/* Filters */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/internships/national"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <MapPin className="h-3 w-3 text-indigo-500" />
                    <span>National (ET)</span>
                  </Link>
                  <Link
                    to="/internships/international"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <Globe2 className="h-3 w-3 text-indigo-500" />
                    <span>International</span>
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  to="/internships"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Discover Internships</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* 3. JOBS CARD (NATIONAL & INTERNATIONAL) */}
            <div
              id="jobs-card"
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 hover:border-emerald-400 dark:hover:border-emerald-500 active:scale-[0.99] transition-all duration-300 ease-out"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3.5 rounded-2xl border text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-900 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                    <Briefcase className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Local & Remote
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                  Early Career Jobs
                </h3>

                <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                  Graduate rotation schemes, junior software engineering positions, and high-impact early career roles.
                </p>

                {/* Filters */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/jobs/national"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <MapPin className="h-3 w-3 text-emerald-500" />
                    <span>National (ET)</span>
                  </Link>
                  <Link
                    to="/jobs/international"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <Globe2 className="h-3 w-3 text-emerald-500" />
                    <span>International</span>
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>Discover Jobs</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* 4. TRAINING PROGRAMS CARD (NATIONAL & INTERNATIONAL) */}
            <div
              id="training-card"
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2 hover:border-purple-400 dark:hover:border-purple-500 active:scale-[0.99] transition-all duration-300 ease-out"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3.5 rounded-2xl border text-purple-600 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-900 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                    <BookOpen className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                    Bootcamps & Cohorts
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                  Training Programs
                </h3>

                <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                  Intensive tech bootcamps, AI cohorts, cloud certifications, and leadership fellowships to level up your skillset.
                </p>

                {/* Filters */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/training/national"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <MapPin className="h-3 w-3 text-purple-500" />
                    <span>National (ET)</span>
                  </Link>
                  <Link
                    to="/training/international"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <Globe2 className="h-3 w-3 text-purple-500" />
                    <span>International</span>
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  to="/training"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  <span>Discover Training</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* 5. COMPETITIONS & HACKATHONS CARD (NATIONAL & INTERNATIONAL) */}
            <div
              id="competitions-card"
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-2 hover:border-amber-400 dark:hover:border-amber-500 active:scale-[0.99] transition-all duration-300 ease-out sm:col-span-2 lg:col-span-1"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="p-3.5 rounded-2xl border text-amber-600 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                    <Trophy className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Hackathons & Prizes
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-amber-600 transition-colors">
                  Competitions
                </h3>

                <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                  Global student hackathons, algorithmic coding competitions, and monetary grants for young innovators.
                </p>

                {/* Filters */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/competitions/national"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <MapPin className="h-3 w-3 text-amber-500" />
                    <span>National (ET)</span>
                  </Link>
                  <Link
                    to="/competitions/international"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-300 dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    <Globe2 className="h-3 w-3 text-amber-500" />
                    <span>International</span>
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  to="/competitions"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  <span>Discover Competitions</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================
          HOW IT WORKS: 4-STAGE PIPELINE & INTERACTIVE SIMULATOR
      ========================================================= */}
      <section id="how-it-works" className="scroll-mt-20 relative border-y border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-24 px-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl space-y-16">

          {/* Section Header */}
          <div className="mx-auto max-w-3xl text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              <Cpu className="h-3.5 w-3.5" /> Autonomous Engine Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              How OpportunityAI Really Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Behind the simple interface is a multi-stage autonomous pipeline. We standardize your academic standing, calibrate skill ontologies, continuously audit official host portals for fake listings, and calculate transparent match scores.
            </p>
          </div>

          {/* The 4 Architectural Pipeline Stages */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Profile & Degree Ingestion',
                tag: 'Input Vector',
                desc: 'Captures degree level (Bachelor, Master, PhD), cumulative GPA scale, graduation year, and citizenship to enforce strict eligibility filters.',
                highlight: 'Standardizes local & global university GPA systems',
                link: '/onboarding/profile',
                cta: 'Setup Profile'
              },
              {
                step: '02',
                title: 'Canonical Skill Calibration',
                tag: 'Ontology Mapping',
                desc: 'Maps raw skill declarations (Python, React, CAD, GIS, Financial Analysis) against live industry taxonomies with calibrated proficiency weights.',
                highlight: 'Distinguishes core strengths from secondary tools',
                link: '/onboarding/skills',
                cta: 'Calibrate Skills'
              },
              {
                step: '03',
                title: 'Autonomous Sentinel Audit',
                tag: '24/7 Verification',
                desc: 'Background bots crawl official university, donor, and corporate portals. Expired deadlines and paid application scams are automatically purged.',
                highlight: '100% verified domains (DAAD, Google, ALX, etc.)',
                link: '/#explore-domains',
                cta: 'View Verified Carts'
              },
              {
                step: '04',
                title: 'Explainable AI Match & Apply',
                tag: 'Direct Portal Link',
                desc: 'Generates transparent 0–100% scores explaining why you qualify. Directs you directly to the official host portal with zero middleman fees.',
                highlight: 'Actionable rationale + 1-click official portal URL',
                link: '/onboarding/preferences',
                cta: 'Start Matching'
              }
            ].map((stage, idx) => (
              <div
                key={idx}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-400 dark:hover:border-blue-500 active:scale-[0.99] transition-all duration-300 ease-out hover:-translate-y-2"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-black text-xs shadow-md shadow-blue-500/25 transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                      {stage.step}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded-full border border-blue-200/60 dark:border-blue-900/60">
                      {stage.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                    {stage.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    {stage.desc}
                  </p>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-2.5 border border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">Key Mechanism:</span> {stage.highlight}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Link
                    to={stage.link}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>{stage.cta}</span>
                    <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Live Engine Mechanics Visualizer */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Interactive Simulation
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                  Live Engine Pipeline Visualizer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click through the 4 operational stages below to see how candidate data transforms into verified matches:
                </p>
              </div>

              {/* Stage Switcher Tabs */}
              <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 shrink-0 gap-1 overflow-x-auto max-w-full">
                {['1. Student Ingestion', '2. Skill Calibration', '3. Sentinel Verification', '4. AI Score & Apply'].map((tab, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveEngineStep(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeEngineStep === idx
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Stage Preview Canvas */}
            <div className="pt-6">
              {activeEngineStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 text-xs font-bold">
                      <GraduationCap className="h-4 w-4" /> Stage 1: Candidate Normalized Profile
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Raw Academic Record Normalization
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Universities worldwide use different grading benchmarks (4.0 scales, percentage systems, honors classes). OpportunityAI translates your university level and location into canonical parameters compatible with international scholarship databases.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Degree Level</span>
                        <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">B.Sc. Software Eng</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">GPA Scale</span>
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">3.82 / 4.0 (Top 5%)</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Citizenship</span>
                        <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">Ethiopia (Eligible)</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Current Status</span>
                        <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-0.5">Graduating 2026</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/40 p-5 space-y-3">
                    <span className="text-xs font-bold text-blue-800 dark:text-blue-300">Target Eligibility Match</span>
                    <ul className="text-xs space-y-2 text-slate-700 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[3]" /> Master's Scholarships (DAAD, Chevening, Erasmus)
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[3]" /> Global Tech Internships (Google EMEA, Microsoft)
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[3]" /> Local Fellowships & Accelerator Cohorts (ALX, A2SV)
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeEngineStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-bold">
                      <Layers className="h-4 w-4" /> Stage 2: Canonical Skill Calibration & Vector Weights
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Taxonomy Alignment & Proficiency Scoring
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Instead of superficial keyword matching, our system evaluates semantic relationships between technologies and tools. Python proficiency is linked with machine learning and backend APIs, ensuring accurate suggestions even if listings use alternate phrasing.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
                        Python (Advanced · Weight 1.0)
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-800">
                        React.js (Proficient · Weight 0.9)
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-xs font-bold border border-purple-200 dark:border-purple-800">
                        Data Structures & Algorithms (High · Weight 0.95)
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                        Docker & Cloud DevOps (Intermediate · Weight 0.8)
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/40 p-5 space-y-2.5">
                    <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300">Semantic Career Alignment</span>
                    <div className="space-y-2 text-xs">
                      <div>
                        <div className="flex justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
                          <span>Software Engineering Track</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">96% Fit</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: '96%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
                          <span>AI & Data Science Track</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">91% Fit</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: '91%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeEngineStep === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 text-xs font-bold">
                      <ShieldCheck className="h-4 w-4" /> Stage 3: Autonomous Verification Sentinel
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Zero-Spam Verification & Live Deadline Radar
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Every listing is continuously checked against official institutional domains. Fake grant solicitations requiring payments, dead external URLs, and closed application cycles are instantly purged so you never waste time.
                    </p>
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Host Domain Authenticity Check
                        </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          Verified Official (daad.de)
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Application Fee Audit
                        </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          $0 Fee Confirmed (100% Free)
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Deadline Countdown Active
                        </span>
                        <span className="font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                          Nov 30, 2026 (44 Days Left)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/40 p-5 space-y-3">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">TrustScore Rating</span>
                    <div className="text-center py-2">
                      <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">100 / 100</div>
                      <p className="text-[11px] text-slate-500 mt-1">Institutional Verified Authority</p>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 border-t border-emerald-200 dark:border-emerald-800/80 pt-2 leading-relaxed">
                      Zero unverified aggregators. Applicants are linked directly to the university or sponsor submission portal.
                    </p>
                  </div>
                </div>
              )}

              {activeEngineStep === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 text-xs font-bold">
                      <Zap className="h-4 w-4 fill-blue-600 text-blue-600" /> Stage 4: Explainable Match & Official 1-Click Apply
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Transparent Compatibility Score & Clear Rationale
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Instead of a black box, you see exactly why a match was recommended. We compute academic eligibility (99%), skill relevance (96%), and nationality criteria (100%), generating a single 98% compatibility rating.
                    </p>

                    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-blue-600">Sample Live Match Output:</span>
                          <h5 className="text-sm font-black text-slate-900 dark:text-white">DAAD Master's Grant in Public Policy & Technology</h5>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-black">
                          98% Match
                        </span>
                      </div>
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        ✦ Rationale: Degree level (B.Sc.), STEM discipline, and Ethiopian citizenship satisfy all host requirements.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-md">
                    <span className="text-xs font-bold text-slate-500 uppercase">Direct Application Portal</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      OpportunityAI never takes intermediate custody of your documents or charging application fees.
                    </p>
                    <a
                      href="/onboarding/profile"
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-md hover:bg-blue-700 transition-all"
                    >
                      <span>Calibrate Your Profile Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================
          LIVE MATCH SHOWCASE & ACCURACY PREVIEW
      ========================================================= */}
      <section className="relative px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Text */}
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Pipelines
            </span>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              Sourced Listings with Verified Eligibility
            </h2>

            <p className="text-sm font-normal leading-relaxed text-slate-600 dark:text-slate-300">
              Never waste time on expired links or fake opportunities. Our pipeline continuously audits application deadlines, verifies origin domains, and calculates match scores tailored to your profile.
            </p>

            <div className="space-y-3 pt-2">
              {[
                { title: 'Semantic Keyword & Vector Matching', desc: 'Understands query intent across Amharic & English.' },
                { title: 'Automated Deadline Radar', desc: 'Warns when cutoff dates are approaching so you never miss an application.' },
                { title: 'Verified Organization TrustScore', desc: 'Every opportunity is ranked with a 0–100% trust rating.' }
              ].map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{feat.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Match Cards Preview */}
          <div className="lg:col-span-7 space-y-3.5">
            {[
              {
                title: 'Helmut-Schmidt MSc Masters Grant in Public Policy',
                org: 'DAAD German Academic Exchange Service',
                country: 'Germany',
                match: 98,
                reason: 'Education & Field match: Bachelor\'s Degree in Economics / Social Sciences',
                category: 'Scholarship',
                badgeColor: 'text-blue-700 bg-blue-50 border-blue-200'
              },
              {
                title: 'Google Software Engineering Internship 2026',
                org: 'Google EMEA',
                country: 'Remote / Switzerland',
                match: 96,
                reason: 'Strong skills match: Python · React · Algorithms',
                category: 'Internship',
                badgeColor: 'text-indigo-700 bg-indigo-50 border-indigo-200'
              },
              {
                title: 'ALX Cloud Computing & DevOps Training Accelerator',
                org: 'ALX Africa',
                country: 'Ethiopia',
                match: 94,
                reason: 'Matches career track in Cloud / DevOps',
                category: 'Training',
                badgeColor: 'text-purple-700 bg-purple-50 border-purple-200'
              },
              {
                title: 'Microsoft Imagine Cup Global Student Technology Challenge',
                org: 'Microsoft Corporation',
                country: 'Worldwide / United States',
                match: 99,
                reason: 'Target Hackathon & Competition for STEM Students',
                category: 'Competition',
                badgeColor: 'text-amber-700 bg-amber-50 border-amber-200'
              }
            ].map((card, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${card.badgeColor}`}>
                      {card.category}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" /> {card.country}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <Zap className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                    {card.match}% Match
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {card.title}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">{card.org}</p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 text-[11px]">
                    ✦ {card.reason}
                  </span>
                  <Link to="/search" className="font-bold text-blue-600 hover:underline">
                    View listing →
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================
          5. CONTACT SECTION: DIRECT SUPPORT & INQUIRIES
      ========================================================= */}

      <section className="relative px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-gray-400 p-8 sm:p-14 text-center text-white shadow-2xl border border-slate-900">

          {/* Luminous Glow Orbs */}
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-lg">
              <Sparkles className="h-7 w-7" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to Discover Your Next Global Opportunity?
            </h2>

            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
              Create your account and complete your 3-step profile to unlock AI matching scores and detailed eligibility explanations tailored to your career goals.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/30 transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span>Create Free Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/onboarding/profile"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 hover:border-white/40 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white/15"
              >
                <span>Resume 3-Step Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};