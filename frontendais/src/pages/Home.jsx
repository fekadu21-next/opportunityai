import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Search,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Zap,
  Building2,
  ArrowUpRight,
  Award,
  Globe2,
  Compass,
  Filter,
  Check,
  TrendingUp,
  ShieldCheck,
  Layers,
  ChevronRight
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
    <div className="w-full bg-slate-50/50 text-slate-900 selection:bg-indigo-500/20 overflow-x-hidden min-h-screen">

      {/* ================= HERO SECTION ================= */}
      <section className="relative w-full px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:px-8 flex flex-col items-center justify-center overflow-hidden">

        {/* Dynamic Mesh Grid & Blurred Ambient Light */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50 pointer-events-none" />

        <div className="absolute top-0 left-1/2 -z-10 -translate-x-1/2 blur-[120px] w-full max-w-7xl h-[480px] pointer-events-none opacity-40">
          <div className="absolute top-0 right-1/4 w-[45%] h-full bg-gradient-to-br from-indigo-500 via-sky-400 to-indigo-300 rounded-full" />
          <div className="absolute bottom-0 left-1/4 w-[35%] h-[80%] bg-gradient-to-tr from-violet-400 to-blue-400 rounded-full mix-blend-multiply" />
        </div>

        {/* Main Content Box */}
        <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-6 duration-700">

          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-700 border border-indigo-100 shadow-sm backdrop-blur-md mb-6">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>AI-Driven Match Engine v2.4</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-black sm:text-6xl md:text-7xl tracking-tight text-slate-900 max-w-4xl leading-[1.08]">
            Discover Global & Local <br />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
              Scholarships & Careers
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl font-normal leading-relaxed">
            Eliminate hours of manual browsing. OpportunityAI matches your academic background and interests with thousands of verified international grants, regional internships, and early career roles.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="mt-8 w-full max-w-2xl bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-200/50 p-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all duration-300 backdrop-blur-xl"
          >
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex-1 w-full flex items-center gap-3 px-3">
                <Search className="h-5 w-5 text-indigo-600 shrink-0 stroke-[2.2]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask AI (e.g., 'Fully funded STEM Master's in Canada or Remote Tech Internships')"
                  className="w-full bg-transparent h-12 text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto h-11 px-7 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-bold text-white shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <span>Find Matches</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Interactive Quick Prompts */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-2xl">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> Popular Prompts:
            </span>
            {[
              'DAAD Scholarship Germany',
              'Google Software Internship 2026',
              'Erasmus Mundus Masters',
              'Remote Data Analyst Jobs'
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleQuickPrompt(prompt)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-indigo-300 text-xs font-semibold text-slate-600 hover:text-indigo-600 shadow-2xs transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 active:scale-[0.98] transition-all group"
            >
              <span>Build Match Profile</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-all"
            >
              How It Works
            </a>
          </div>

        </div>
      </section>

      {/* ================= METRIC TELEMETRY BAR ================= */}
      <section className="border-y border-slate-200/80 bg-white/80 backdrop-blur-md py-8">
        <div className="mx-auto max-w-6xl px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '12,500+', label: 'Verified Grants & Jobs' },
            { value: '140+', label: 'Countries Covered' },
            { value: '98.4%', label: 'Match Precision' },
            { value: '$24M+', label: 'Funding Secured' }
          ].map((metric, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {metric.value}
              </span>
              <span className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                {metric.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= TARGETED CATEGORIES ================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full inline-block">
            Targeted Hub
          </span>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Explore Opportunities by Domain
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500">Filter through both national initiatives and international awards.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: GraduationCap,
              title: 'Full Scholarships',
              desc: '100% tuition waivers + living stipends for Bachelor’s, Master’s & PhDs.',
              color: 'text-indigo-600 bg-indigo-50 border-indigo-100'
            },
            {
              icon: Briefcase,
              title: 'Global Internships',
              desc: 'Paid placements & tech fellowships at Fortune 500s and startups.',
              color: 'text-emerald-600 bg-emerald-50 border-emerald-100'
            },
            {
              icon: Award,
              title: 'Research Grants',
              desc: 'Funding for independent university research, postdocs & lab projects.',
              color: 'text-violet-600 bg-violet-50 border-violet-100'
            },
            {
              icon: Building2,
              title: 'Early Career Jobs',
              desc: 'Graduate rotation programs & entry-level roles tailored for alumni.',
              color: 'text-amber-600 bg-amber-50 border-amber-100'
            }
          ].map((cat, i) => {
            const IconComponent = cat.icon;
            return (
              <div
                key={i}
                className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 hover:border-indigo-200 cursor-pointer"
              >
                <div className={`inline-flex p-3 rounded-2xl border ${cat.color} mb-5`}>
                  <IconComponent className="h-6 w-6 stroke-[2.2]" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center justify-between">
                  <span>{cat.title}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
                </h3>
                <p className="mt-2 text-xs font-medium text-slate-500 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS STEPPER ================= */}
      <section id="how-it-works" className="py-20 bg-slate-100/60 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full inline-block">
              Engine Mechanics
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">How OpportunityAI Match Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              {
                step: '01',
                title: 'Build Neural Profile',
                desc: 'Input your academic field, skill vectors, GPA/grades, and target countries.'
              },
              {
                step: '02',
                title: 'AI Eligibility Audit',
                desc: 'Our system analyzes criteria against 12,000+ databases to score your qualification likelihood.'
              },
              {
                step: '03',
                title: 'Track & Apply Directly',
                desc: 'Receive localized alerts before deadlines close and apply via direct portal links.'
              }
            ].map((item, idx) => (
              <div key={idx} className="relative rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs hover:shadow-md transition-all">
                <span className="text-4xl font-black text-slate-200">{item.step}</span>
                <h3 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURE INTERACTIVE PREVIEW ================= */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full inline-block">
              Precision Intelligence
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl leading-tight">
              Designed for National and Global Success
            </h2>
            <p className="text-slate-600 text-sm font-medium leading-relaxed">
              Whether you are seeking domestic university funding or international corporate internships, our system filters out dead links and fraudulent listings.
            </p>

            <div className="space-y-4 pt-2">
              {[
                { title: 'Verified Global Pipelines', desc: 'Continuous verification prevents expired or misleading applications.' },
                { title: 'Profile Match Score Matrix', desc: 'Instantly view a percentage score based on your unique credentials.' },
                { title: 'Automated Deadline Radar', desc: 'Never miss an application cutoff with automated reminder schedules.' }
              ].map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{feat.title}</h4>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Visual UI Preview Card */}
          <div className="lg:col-span-6 relative rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl shadow-indigo-500/5 overflow-hidden">
            <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-indigo-100 blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Match Preview System</span>
            </div>

            <div className="mt-6 space-y-4 relative z-10">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-md">
                    DAAD
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">Helmut-Schmidt MSc Grant</h5>
                    <p className="text-xs text-slate-500">Germany • Full Funding</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                    98% Match
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center shadow-md">
                    GOOG
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">SWE Internship 2026</h5>
                    <p className="text-xs text-slate-500">EMEA / Remote • Early Career</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-indigo-100 text-indigo-800 border border-indigo-200">
                    94% Match
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-violet-600 text-white font-black text-xs flex items-center justify-center shadow-md">
                    MUND
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">Erasmus Joint Master's</h5>
                    <p className="text-xs text-slate-500">Europe (Multi-country)</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                    91% Match
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= BOTTOM CTA BANNER ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-8 sm:p-12 text-center shadow-2xl shadow-indigo-950/20 relative overflow-hidden border border-slate-800">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Ready to Find Your Next Global Path?
          </h2>
          <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Join thousands of students and early career professionals who have matched with scholarships and positions worldwide.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/register"
              className="px-8 py-3.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 active:scale-[0.98] transition-all"
            >
              Get Started for Free
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};