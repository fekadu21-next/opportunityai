import React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Search,
  Target,
  Clock3,
  FileText,
  Globe2,
} from "lucide-react";

export const About = () => {
  const services = [
    {
      icon: GraduationCap,
      title: "Scholarships & Education",
      description:
        "Discover scholarships, study programs, fellowships, and educational opportunities that match your goals.",
      color: "bg-blue-50 text-blue-700 border border-blue-200/60",
    },
    {
      icon: BriefcaseBusiness,
      title: "Jobs & Internships",
      description:
        "Explore career opportunities, internships, graduate positions, and professional development programs.",
      color: "bg-purple-50 text-purple-700 border border-purple-200/60",
    },
    {
      icon: BrainCircuit,
      title: "AI-Powered Matching",
      description:
        "Use your academic background, skills, interests, and goals to identify potentially relevant opportunities.",
      color: "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
    },
    {
      icon: FileText,
      title: "Eligibility Analysis",
      description:
        "Review application requirements, qualifications, and eligibility information before applying.",
      color: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
    },
    {
      icon: Clock3,
      title: "Deadline Tracking",
      description:
        "Keep important application dates visible and organize your search around upcoming deadlines.",
      color: "bg-amber-50 text-amber-700 border border-amber-200/60",
    },
    {
      icon: Globe2,
      title: "Opportunities in One Place",
      description:
        "Access organized opportunity information and available source links without searching every website individually.",
      color: "bg-cyan-50 text-cyan-700 border border-cyan-200/60",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-slate-950">
        {/* Crisp natural hero background image */}
        <div className="absolute inset-0 -z-20">
          <img
            src="/hero.jpg"
            alt="Students learning and collaborating"
            className="h-full w-full object-cover object-center"
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.src = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=85";
            }}
          />
        </div>

        {/* Clean, natural contrast overlay so the actual image is bright and clearly visible */}
        <div className="absolute inset-0 -z-10 bg-slate-950/45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/80 via-slate-950/40 to-transparent" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-36">
          {/* Hero text */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-indigo-100 backdrop-blur-sm">
              <Lightbulb className="h-4 w-4 text-cyan-300" />
              Discover opportunities. Build your future.
            </div>

            <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              About
              <span className="mt-2 block bg-gradient-to-r from-cyan-300 via-indigo-200 to-white bg-clip-text text-transparent">
                Opportunity AI
              </span>
            </h1>

            <p className="mt-6 text-base leading-8 text-slate-200 sm:text-lg drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
              Your intelligent platform for discovering scholarships,
              jobs, internships, training programs, and other opportunities.
              We use AI-assisted search and analysis to help you find
              relevant possibilities and make informed decisions about
              your future.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="/opportunities"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-indigo-950 transition-all hover:bg-cyan-100 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
              >
                Explore Opportunities
                <ArrowRight className="h-5 w-5" />
              </a>

              <a
                href="#our-services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 font-bold text-white transition-all hover:bg-white/20 backdrop-blur-sm hover:-translate-y-0.5 active:scale-95"
              >
                Our Services
                <ArrowUpRight className="h-5 w-5" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-200">
              <span className="flex items-center gap-2 drop-shadow">
                <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                Smart discovery
              </span>
              <span className="flex items-center gap-2 drop-shadow">
                <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                Personalized relevance
              </span>
            </div>
          </div>

          {/* Hero visual: static glass card with crystal clear image */}
          <div className="mx-auto w-full max-w-lg">
            <div className="group rounded-3xl border border-white/25 bg-white/10 p-3 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-4 transition-all duration-300 hover:border-white/40 hover:shadow-cyan-500/10 hover:-translate-y-1">
              <div className="relative overflow-hidden rounded-2xl bg-slate-900 shadow-inner">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85"
                  alt="Students working together toward their goals"
                  className="h-64 w-full object-cover sm:h-80 transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />

                {/* Subtle bottom gradient only behind text for clean legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="text-sm font-bold uppercase tracking-widest text-cyan-300 drop-shadow-sm">
                    Your future, your opportunities
                  </p>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight text-white sm:text-3xl drop-shadow-sm">
                    Find opportunities that move you forward.
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-2 pt-4">
                <div className="rounded-xl bg-white/10 hover:bg-white/20 p-3 text-center transition-all duration-200 cursor-default hover:-translate-y-0.5">
                  <GraduationCap className="mx-auto h-6 w-6 text-cyan-300" />
                  <p className="mt-2 text-xs font-bold text-white">
                    Education
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 hover:bg-white/20 p-3 text-center transition-all duration-200 cursor-default hover:-translate-y-0.5">
                  <BriefcaseBusiness className="mx-auto h-6 w-6 text-purple-300" />
                  <p className="mt-2 text-xs font-bold text-white">
                    Careers
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 hover:bg-white/20 p-3 text-center transition-all duration-200 cursor-default hover:-translate-y-0.5">
                  <BrainCircuit className="mx-auto h-6 w-6 text-emerald-300" />
                  <p className="mt-2 text-xs font-bold text-white">
                    AI Matching
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY OPPORTUNITY AI */}
      <section className="px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
              Why Opportunity AI?
            </p>

            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Finding the right opportunity should not be complicated.
            </h2>
            <p className="mt-6 leading-8 text-slate-600">
              Scholarships, jobs, and training programs are often
              published across different websites. Understanding their
              requirements and deadlines can take considerable time.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Opportunity AI aims to simplify this process by organizing
              opportunity information, analyzing available requirements,
              and helping users discover options that align with their
              academic backgrounds, skills, and career goals.
            </p>
          </div>

          <div className="group rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-cyan-50/50 p-7 sm:p-9 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 group-hover:scale-105 transition-transform">
              <Target className="h-7 w-7" />
            </div>

            <h3 className="mt-6 text-2xl font-extrabold text-slate-950">
              Our goal
            </h3>

            <p className="mt-4 leading-8 text-slate-600">
              Help people spend less time searching through scattered
              information and more time understanding opportunities,
              preparing applications, and pursuing their goals.
            </p>

            <div className="mt-7 border-t border-indigo-100 pt-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                <p className="text-sm leading-7 text-slate-700">
                  Find relevant opportunities more efficiently.
                </p>
              </div>


              <div className="mt-3 flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                <p className="text-sm leading-7 text-slate-700">
                  Understand important requirements and deadlines.
                </p>
              </div>

              <div className="mt-3 flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                <p className="text-sm leading-7 text-slate-700">
                  Make more informed educational and career decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section
        id="our-services"
        className="bg-slate-50/70 px-5 py-20 sm:px-8 lg:px-10 lg:py-24 border-y border-slate-200/70"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-bold text-indigo-700 shadow-sm">
              <Search className="h-4 w-4" />
              Our Services
            </div>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Everything starts with the right opportunity.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Explore the key services designed to make opportunity
              discovery, evaluation, and planning easier.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.title}
                  className="group rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-950/5 hover:-translate-y-1.5 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-300 ${service.color}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {service.description}
                    </p>
                  </div>

                  <a
                    href="/opportunities"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-950 transition-colors pt-4 border-t border-slate-100"
                  >
                    Explore opportunities
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
              Simple workflow
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              From searching to taking action.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Discover",
                description:
                  "Search available opportunities across supported sources and listings.",
              },
              {
                number: "02",
                title: "Understand",
                description:
                  "Review descriptions, eligibility information, requirements, and deadlines.",
              },
              {
                number: "03",
                title: "Apply",
                description:
                  "Visit the official source, confirm the details, and follow its application process.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="group rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-950/5 hover:-translate-y-1.5"
              >
                <span className="text-sm font-black tracking-widest text-indigo-600 group-hover:text-indigo-700 transition-colors">
                  STEP {step.number}
                </span>

                <h3 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-7 text-slate-500">
            AI-assisted analysis may contain errors. Always verify
            eligibility, deadlines, and application requirements with
            the official opportunity provider.
          </p>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-24">
        <div className="group relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 px-6 py-14 text-center sm:px-12 sm:py-16 shadow-2xl border border-indigo-900/50 hover:border-indigo-800 transition-all duration-300">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <h2 className="text-3xl font-black leading-tight text-white sm:text-4xl">
              Your next opportunity could be closer than you think.
            </h2>

            <p className="mt-5 leading-8 text-indigo-100">
              Start exploring opportunities that align with your
              education, skills, and ambitions.
            </p>

            <a
              href="/opportunities"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-indigo-950 transition-all hover:bg-cyan-100 hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
            >
              Explore Opportunities
              <ArrowRight className="h-5 w-5" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
