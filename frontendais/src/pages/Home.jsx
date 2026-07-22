import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Globe2,
  ShieldCheck,
  Sparkles,
  Search,
  ChevronDown,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export const Home = () => {
  const [searchQuery, setSearchQuery] = useState('I need a scholarship in Germany');
  const navigate = useNavigate();

  return (
    <div className="w-full bg-white text-slate-900 selection:bg-blue-500/30 overflow-x-hidden">

      {/* ================= INTERACTIVE NAVIGATION HEADER ================= */}
      {/* <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20">Ω</div>
            <span className="font-black text-xl tracking-tight bg-gradient-to-r from-slate-900 to-slate-800 bg-clip-text text-transparent">OpportunityAI</span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/register" className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-950 text-xs font-bold text-white shadow-md hover:bg-slate-900 transition-all active:scale-[0.98]">
              Dashboard
            </Link>
          </div>
        </div>
      </header> */}

      {/* ================= HERO & AI SEARCH MATRIX ================= */}
      <section className="relative w-full px-4 pt-24 pb-20 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60" />

        <div className="absolute top-12 left-1/2 -z-10 -translate-x-1/2 blur-[140px] w-full max-w-7xl h-[400px] pointer-events-none opacity-40">
          <div className="absolute top-0 right-1/4 w-[40%] h-full bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full" />
          <div className="absolute bottom-0 left-1/4 w-[35%] h-[80%] bg-gradient-to-tr from-pink-400 to-purple-500 rounded-full mix-blend-multiply" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 border border-blue-200/60 backdrop-blur-sm mb-8 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
            Ecosystem for Global Education
          </div>

          <h1 className="text-4xl font-black sm:text-7xl tracking-tight text-slate-900 max-w-3xl leading-[1.05]">
            Find Scholarships, <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Internships & Jobs</span> with AI
          </h1>

          {/* ================= HIGH-END AI SEARCH BAR INTERACTION ================= */}
          <div className="mt-12 w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/50 p-2 border-b-4 border-slate-300/70 group focus-within:border-blue-500 transition-all">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex-1 w-full flex items-center gap-3 px-3">
                <Search className="h-5 w-5 text-blue-600 shrink-0 stroke-[2.5]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Opportunities..."
                  className="w-full bg-transparent h-12 text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400"
                />
              </div>
              <button 
                onClick={() => navigate(`/search?q=${encodeURIComponent(searchQuery)}`)}
                className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer">
                Search
              </button>
            </div>
          </div>

          {/* ================= TRENDING OPPORTUNITIES TILES ================= */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">Trending:</span>
            {['DAAD Scholarship', 'Google Internship', 'Microsoft Graduate Program'].map((trend) => (
              <button
                key={trend}
                onClick={() => setSearchQuery(trend)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white text-xs font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-2xs transition-all cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-blue-500" />
                {trend}
              </button>
            ))}
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-xl shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.98] transition-all group"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] transition-all"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* ================= METRIC HIGHLIGHTS / VALUE PROPS ================= */}
      <section className="mx-auto max-w-5xl px-4 pb-16 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'AI Recommendations', desc: 'Custom tailored' },
          { label: 'Daily Updated Opportunities', desc: 'Real-time syncing' },
          { label: 'Deadline Alerts', desc: 'Never miss a date' },
          { label: 'Personalized Dashboard', desc: 'Centralized telemetry' }
        ].map((prop, idx) => (
          <div key={idx} className="bg-slate-50/60 border border-slate-100 p-4 rounded-2xl flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5 shrink-0 stroke-[2.5]" />
            <div>
              <p className="text-xs font-bold text-slate-800 tracking-tight leading-tight">{prop.label}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{prop.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ================= INTELLECTUAL FRAMEWORK FEATURES SECTION ================= */}
      <section id="features" className="relative w-full bg-slate-50/70 border-t border-slate-100 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">

          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-xs font-bold tracking-widest uppercase text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-md inline-block">
              Why Choose OpportunityAI?
            </h2>
            <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to succeed
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
              {[
                {
                  icon: Globe2,
                  title: 'Global Opportunities',
                  desc: 'Access an open worldwide network database of scholarships tailored cleanly for diverse global backgrounds and educational tiers.'
                },
                {
                  icon: BookOpen,
                  title: 'Skill Based Matching',
                  desc: 'Incorporate your customized skill nodes to let our algorithms autonomously match you with targeted educational tracks.'
                },
                {
                  icon: ShieldCheck,
                  title: 'Verified Grants',
                  desc: 'Every single indexed capability grant is systematically authenticated by system operators to guarantee a secure pipeline.'
                }
              ].map((feat, index) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={index}
                    className="flex flex-col bg-white border border-slate-200/70 p-8 rounded-3xl shadow-sm hover:shadow-md hover:border-slate-300/80 transition-all duration-300 relative group"
                  >
                    <dt className="flex flex-col gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                        <Icon className="h-5 w-5 stroke-[2.2]" />
                      </div>
                      <span className="text-lg font-bold tracking-tight text-slate-900">
                        {feat.title}
                      </span>
                    </dt>
                    <dd className="mt-3 flex flex-auto flex-col text-sm font-medium leading-relaxed text-slate-500">
                      <p className="flex-auto">{feat.desc}</p>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

        </div>
      </section>

    </div>
  );
};