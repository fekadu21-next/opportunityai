import React from 'react';
import { Target, Compass, Sparkles, UserPlus, FileText, Cpu, CheckCircle } from 'lucide-react';

export const About = () => {
  return (
    <div className="w-full bg-white text-slate-900 selection:bg-blue-500/30 overflow-x-hidden min-h-[calc(100vh-140px)]">
      
      {/* ================= HEADER INTRO SECTION ================= */}
      <section className="relative w-full px-4 pt-32 pb-16 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
        {/* Subtle grid texture overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50 pointer-events-none" />
        
        <div className="relative mx-auto max-w-3xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 border border-blue-200/60 shadow-sm shadow-blue-500/5 mb-6">
            <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
            Democratizing Education Funding
          </div>
          <h1 className="text-4xl font-black sm:text-6xl tracking-tight text-slate-900 leading-none">
            About <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">ScholarLink</span>
          </h1>
          <p className="mt-6 text-base sm:text-lg font-medium leading-relaxed text-slate-500 max-w-2xl">
            We believe that global educational mobility shouldn't be governed by bureaucratic hurdles. Our architecture bridges the gap between raw potential and verified funding institutions.
          </p>
        </div>
      </section>

      {/* ================= MISSION & IMPACT BLOCK ================= */}
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl border border-slate-900 flex flex-col md:flex-row gap-8 items-start md:items-center">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 backdrop-blur-md">
            <Target className="h-7 w-7 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl mb-3">Our Core Mandate</h2>
            <p className="text-sm sm:text-base text-slate-400 font-medium leading-relaxed">
              Navigating global education funds is needlessly complex. ScholarLink streamlines the discovery pipeline by enabling high-performing candidates to deploy standard profile matrices and display functional capability tracking directly to accredited global administrators.
            </p>
          </div>
        </div>
      </section>

      {/* ================= HOW IT OPERATES MATRIX ================= */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Compass className="h-5 w-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">Functional Architecture</h2>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Four stages to deployment ready optimization</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              icon: UserPlus,
              step: '01',
              title: 'Identity Registration',
              desc: 'Establish your root account access parameters using protected cryptographic identity protocols safely in seconds.'
            },
            {
              icon: FileText,
              step: '02',
              title: 'Profile Structuring',
              desc: 'Configure your core metadata parameters including university vectors, academic tracks, geographical records, and long-term targets.'
            },
            {
              icon: Cpu,
              step: '03',
              title: 'Skill Vector Mapping',
              desc: 'Select from a curated repository of master skill nodes managed and actively indexed by system core control teams.'
            },
            {
              icon: CheckCircle,
              step: '04',
              title: 'Ecosystem Matching',
              desc: 'Allow our routing framework to match verified resource pools seamlessly against your explicit capabilities profile.'
            }
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={index} 
                className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative group"
              >
                <div className="absolute top-4 right-6 text-3xl font-black text-slate-100 group-hover:text-slate-200 select-none transition-colors">
                  {item.step}
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 border border-slate-100 group-hover:border-blue-100 transition-all duration-300">
                    <Icon className="h-5 w-5 stroke-[2]" />
                  </div>
                  <div className="space-y-1 pr-6">
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-500">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};