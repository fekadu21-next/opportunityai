import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import opportunityAiGlobe from '../assets/opportunity_ai_globe.png';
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
} from 'lucide-react';

export const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e?.preventDefault();

    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleQuickPrompt = (prompt) => {
    setSearchQuery(prompt);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fcfdff] text-slate-800 selection:bg-indigo-500/20">

      {/* =========================================================
          HERO SECTION
      ========================================================= */}
      <section className="relative flex w-full flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24 lg:px-8">

        {/* Main background */}
        <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-50 via-cyan-50 to-violet-50" />

        {/* Vibrant Multi-color Animated Mesh Gradients */}
        <div className="absolute -left-20 -top-20 h-[600px] w-[600px] rounded-full bg-fuchsia-400/40 blur-[130px] mix-blend-multiply animate-[pulse_6s_ease-in-out_infinite] pointer-events-none" />
        <div className="absolute -right-20 top-10 h-[700px] w-[700px] rounded-full bg-cyan-400/40 blur-[140px] mix-blend-multiply animate-[pulse_7s_ease-in-out_infinite] pointer-events-none" />
        <div className="absolute left-1/2 top-[20%] h-[800px] w-[800px] -translate-x-1/2 rounded-full bg-violet-400/40 blur-[150px] mix-blend-multiply pointer-events-none" />
        <div className="absolute left-[10%] bottom-0 h-[500px] w-[500px] rounded-full bg-emerald-300/40 blur-[120px] mix-blend-multiply pointer-events-none" />
        <div className="absolute right-[15%] bottom-0 h-[600px] w-[600px] rounded-full bg-rose-400/40 blur-[130px] mix-blend-multiply pointer-events-none" />

        {/* Subtle dot Grid Overlay */}
        <div className="absolute inset-0 opacity-[0.5] [background-image:radial-gradient(theme(colors.indigo.400)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black_20%,transparent_90%)] pointer-events-none" />

        {/* Top Right Globe Image */}
        <div className="absolute right-[-10%] top-[-10%] hidden lg:block z-0 pointer-events-none animate-[pulse_8s_ease-in-out_infinite]">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-[120px]" />
            <img 
              src={opportunityAiGlobe} 
              alt="Opportunity AI Globe" 
              className="relative h-[700px] w-[700px] object-cover opacity-95 transition-transform duration-1000 hover:scale-105 [mask-image:radial-gradient(circle_at_center,black_25%,transparent_50%)] [-webkit-mask-image:radial-gradient(circle_at_center,black_25%,transparent_50%)] mix-blend-normal"
            />
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">

          {/* Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-4 py-2 text-xs font-bold text-indigo-700 shadow-lg shadow-indigo-500/5 backdrop-blur-xl">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 shadow-[0_0_0_4px_rgba(99,102,241,0.12)] animate-pulse" />
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>AI-Driven Match Engine v2.4</span>
          </div>

          {/* Headline */}
          <h1 className="max-w-5xl text-4xl font-black leading-[1.04] tracking-[-0.04em] text-slate-950 sm:text-6xl md:text-7xl">
            Discover Global & Local
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
              Scholarships & Careers
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-2xl text-base font-medium leading-8 text-slate-600 sm:text-lg">
            Eliminate hours of manual browsing. OpportunityAI matches your academic background and interests with thousands of verified international grants, regional internships, and early career roles.
          </p>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="mt-9 w-full max-w-3xl rounded-[1.35rem] border border-white/80 bg-white/90 p-2 shadow-[0_25px_80px_-25px_rgba(79,70,229,0.35)] backdrop-blur-2xl transition-all duration-300 focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-500/10"
          >
            <div className="flex flex-col items-center gap-2 sm:flex-row">

              <div className="flex h-12 w-full flex-1 items-center gap-3 px-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <Search className="h-5 w-5 text-indigo-600 stroke-[2.2]" />
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask AI (e.g., 'Fully funded STEM Master's in Canada or Remote Tech Internships')"
                  className="h-full w-full bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="group flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-7 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-600 hover:to-indigo-600 active:scale-[0.98] sm:w-auto"
              >
                <span>Find Matches</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </form>

          {/* Quick Prompts */}
          <div className="mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              Popular Prompts:
            </span>

            {[
              'DAAD Scholarship Germany',
              'Google Software Internship 2026',
              'Erasmus Mundus Masters',
              'Remote Data Analyst Jobs',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleQuickPrompt(prompt)}
                className="cursor-pointer rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:shadow-md"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">

            <Link
              to="/register"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-slate-950/15 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98] sm:w-auto"
            >
              <span>Build Match Profile</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-8 py-3.5 text-sm font-bold text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:text-indigo-700 sm:w-auto"
            >
              How It Works
            </a>

          </div>
        </div>
      </section>

      {/* =========================================================
          METRICS
      ========================================================= */}
      <section className="relative border-y border-indigo-100/50 bg-gradient-to-r from-fuchsia-50/60 via-indigo-50/60 to-cyan-50/60 py-8 backdrop-blur-2xl">

        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 text-center md:grid-cols-4">

          {[
            { value: '12,500+', label: 'Verified Grants & Jobs' },
            { value: '140+', label: 'Countries Covered' },
            { value: '98.4%', label: 'Match Precision' },
            { value: '$24M+', label: 'Funding Secured' },
          ].map((metric, idx) => (
            <div
              key={idx}
              className="group rounded-2xl px-3 py-3 transition-all hover:bg-white/80 hover:shadow-lg hover:shadow-indigo-500/5"
            >
              <span className="block text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {metric.value}
              </span>

              <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-600 sm:text-xs">
                {metric.label}
              </span>
            </div>
          ))}

        </div>
      </section>

      {/* =========================================================
          TARGETED CATEGORIES
      ========================================================= */}
      <section className="relative overflow-hidden bg-white/40 px-4 py-24 sm:px-6 lg:px-8">

        {/* Vibrant Body Background Blurs */}
        <div className="absolute left-[-5%] top-0 h-96 w-96 rounded-full bg-purple-200/40 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-[-5%] h-96 w-96 rounded-full bg-cyan-200/40 blur-[130px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-200/40 blur-[140px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <span className="inline-block rounded-full border border-indigo-200 bg-indigo-100/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-indigo-700">
              Targeted Hub
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Explore Opportunities by Domain
            </h2>

            <p className="mt-3 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
              Filter through both national initiatives and international awards.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: GraduationCap,
                title: 'Full Scholarships',
                desc: '100% tuition waivers + living stipends for Bachelor’s, Master’s & PhDs.',
                color: 'text-purple-600 bg-purple-50 border-purple-100',
                shadowColor: 'hover:shadow-purple-500/20 hover:border-purple-200'
              },
              {
                icon: Briefcase,
                title: 'Global Internships',
                desc: 'Paid placements & tech fellowships at Fortune 500s and startups.',
                color: 'text-blue-600 bg-blue-50 border-blue-100',
                shadowColor: 'hover:shadow-blue-500/20 hover:border-blue-200'
              },
              {
                icon: Award,
                title: 'Research Grants',
                desc: 'Funding for independent university research, postdocs & lab projects.',
                color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
                shadowColor: 'hover:shadow-indigo-500/20 hover:border-indigo-200'
              },
              {
                icon: Building2,
                title: 'Early Career Jobs',
                desc: 'Graduate rotation programs & entry-level roles tailored for alumni.',
                color: 'text-teal-600 bg-teal-50 border-teal-100',
                shadowColor: 'hover:shadow-teal-500/20 hover:border-teal-200'
              },
            ].map((cat, i) => {
              const IconComponent = cat.icon;

              return (
                <div
                  key={i}
                  className={`group relative overflow-hidden rounded-[1.6rem] border border-slate-100 bg-white/80 backdrop-blur-md p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-[0_25px_60px_-25px_rgba(79,70,229,0.22)] ${cat.shadowColor}`}
                >

                  <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-50 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

                  <div className={`relative mb-6 inline-flex rounded-2xl border p-3.5 ${cat.color}`}>
                    <IconComponent className="h-6 w-6 stroke-[2.2]" />
                  </div>

                  <h3 className="relative flex items-center justify-between text-lg font-extrabold text-slate-900 transition-colors group-hover:text-indigo-700">
                    <span>{cat.title}</span>

                    <ArrowUpRight className="h-4 w-4 text-slate-300 opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500 group-hover:opacity-100" />
                  </h3>

                  <p className="relative mt-3 text-xs font-medium leading-6 text-slate-500">
                    {cat.desc}
                  </p>

                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* =========================================================
          HOW IT WORKS
      ========================================================= */}
      <section
        id="how-it-works"
        className="relative overflow-hidden border-y border-indigo-100/60 bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/80 py-24"
      >

        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-blue-200/30 blur-[140px] pointer-events-none" />
        <div className="absolute left-[-10%] bottom-0 h-[400px] w-[400px] rounded-full bg-fuchsia-200/30 blur-[120px] pointer-events-none" />
        <div className="absolute right-[-10%] bottom-0 h-[400px] w-[400px] rounded-full bg-cyan-200/30 blur-[120px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto mb-16 max-w-2xl text-center">

            <span className="inline-block rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-indigo-700 shadow-sm">
              Engine Mechanics
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              How OpportunityAI Match Works
            </h2>

          </div>

          <div className="relative grid grid-cols-1 gap-7 md:grid-cols-3">

            {/* Connector */}
            <div className="absolute left-[16.5%] right-[16.5%] top-20 hidden h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent md:block" />

            {[
              {
                step: '01',
                title: 'Build Neural Profile',
                desc: 'Input your academic field, skill vectors, GPA/grades, and target countries.',
              },
              {
                step: '02',
                title: 'AI Eligibility Audit',
                desc: 'Our system analyzes criteria against 12,000+ databases to score your qualification likelihood.',
              },
              {
                step: '03',
                title: 'Track & Apply Directly',
                desc: 'Receive localized alerts before deadlines close and apply via direct portal links.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="group relative rounded-[1.6rem] border border-white/80 bg-white/80 p-8 shadow-[0_20px_50px_-30px_rgba(79,70,229,0.15)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-[0_30px_70px_-30px_rgba(79,70,229,0.3)]"
              >

                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-sm font-black text-white shadow-lg shadow-indigo-600/20">
                  {item.step}
                </div>

                <h3 className="mt-6 text-xl font-extrabold text-slate-950">
                  {item.title}
                </h3>

                <p className="mt-3 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
                  {item.desc}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* =========================================================
          FEATURES / PREVIEW
      ========================================================= */}
      <section
        id="features"
        className="relative overflow-hidden bg-white/40 px-4 py-28 sm:px-6 lg:px-8"
      >

        <div className="absolute left-[-10rem] top-20 h-[500px] w-[500px] rounded-full bg-indigo-200/40 blur-[140px] pointer-events-none animate-[pulse_6s_ease-in-out_infinite]" />
        <div className="absolute right-[-10rem] bottom-10 h-[500px] w-[500px] rounded-full bg-cyan-200/40 blur-[140px] pointer-events-none animate-[pulse_5s_ease-in-out_infinite]" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-12">

          {/* Left */}
          <div className="space-y-7 lg:col-span-6">

            <span className="inline-block rounded-full border border-indigo-200 bg-indigo-100/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-indigo-700">
              Precision Intelligence
            </span>

            <h2 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Designed for National and Global Success
            </h2>

            <p className="max-w-xl text-sm font-medium leading-7 text-slate-600">
              Whether you are seeking domestic university funding or international corporate internships, our system filters out dead links and fraudulent listings.
            </p>

            <div className="space-y-5 pt-2">

              {[
                {
                  title: 'Verified Global Pipelines',
                  desc: 'Continuous verification prevents expired or misleading applications.',
                },
                {
                  title: 'Profile Match Score Matrix',
                  desc: 'Instantly view a percentage score based on your unique credentials.',
                },
                {
                  title: 'Automated Deadline Radar',
                  desc: 'Never miss an application cutoff with automated reminder schedules.',
                },
              ].map((feat, idx) => (
                <div key={idx} className="flex items-start gap-4">

                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-sm">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </div>

                  <div>
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {feat.title}
                    </h4>

                    <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                      {feat.desc}
                    </p>
                  </div>

                </div>
              ))}

            </div>
          </div>

          {/* Preview */}
          <div className="relative lg:col-span-6">

            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-400/20 via-blue-300/10 to-violet-400/20 blur-2xl pointer-events-none" />

            <div className="relative overflow-hidden rounded-[1.8rem] border border-white/90 bg-white/90 p-5 shadow-[0_35px_90px_-35px_rgba(30,41,59,0.35)] backdrop-blur-2xl sm:p-7">

              {/* Browser Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                </div>

                <span className="rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Match Preview System
                </span>

              </div>

              <div className="relative z-10 mt-6 space-y-4">

                {/* Card 1 */}
                <div className="group flex items-center justify-between rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 to-white p-4 transition-all hover:border-indigo-200 hover:shadow-md">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-[10px] font-black text-white shadow-md shadow-indigo-500/20">
                      DAAD
                    </div>

                    <div>
                      <h5 className="text-sm font-extrabold text-slate-950">
                        Helmut-Schmidt MSc Grant
                      </h5>

                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        Germany • Full Funding
                      </p>
                    </div>

                  </div>

                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-700">
                    98% Match
                  </span>

                </div>

                {/* Card 2 */}
                <div className="group flex items-center justify-between rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/70 to-white p-4 transition-all hover:border-blue-200 hover:shadow-md">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-[10px] font-black text-white shadow-md shadow-blue-500/20">
                      GOOG
                    </div>

                    <div>
                      <h5 className="text-sm font-extrabold text-slate-950">
                        SWE Internship 2026
                      </h5>

                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        EMEA / Remote • Early Career
                      </p>
                    </div>

                  </div>

                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-black text-indigo-700">
                    94% Match
                  </span>

                </div>

                {/* Card 3 */}
                <div className="group flex items-center justify-between rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50/70 to-white p-4 transition-all hover:border-violet-200 hover:shadow-md">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-[10px] font-black text-white shadow-md shadow-violet-500/20">
                      MUND
                    </div>

                    <div>
                      <h5 className="text-sm font-extrabold text-slate-950">
                        Erasmus Joint Master's
                      </h5>

                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        Europe (Multi-country)
                      </p>
                    </div>

                  </div>

                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-700">
                    91% Match
                  </span>

                </div>

              </div>

              {/* Bottom glow */}
              <div className="absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl pointer-events-none" />

            </div>
          </div>

        </div>
      </section>

      {/* =========================================================
          BOTTOM CTA
      ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 to-white px-4 py-20 sm:px-6 lg:px-8">

        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-300/15 blur-[120px] pointer-events-none" />

        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] border border-white/80 bg-white/60 backdrop-blur-3xl p-8 text-center shadow-[0_35px_100px_-35px_rgba(79,70,229,0.15)] sm:p-14">

          {/* Decorative glow */}
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-6 w-6 stroke-[2.5]" />
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Ready to Find Your Next Global Path?
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-7 text-slate-600 sm:text-lg">
              Join thousands of students and early career professionals who have matched with scholarships and positions worldwide.
            </p>

            <div className="mt-9 flex justify-center">

              <Link
                to="/register"
                className="group inline-flex items-center gap-2 h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-10 text-sm font-black text-white shadow-xl shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-blue-700 hover:shadow-2xl hover:shadow-indigo-500/30 active:scale-[0.98]"
              >
                Get Started for Free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>

            </div>

          </div>
        </div>
      </section>

    </div>
  );
};