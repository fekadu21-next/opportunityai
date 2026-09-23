import React from 'react';
import { Target, Compass, Sparkles, UserPlus, FileText, Cpu, CheckCircle, ShieldCheck, Globe, Zap } from 'lucide-react';

export const About = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-indigo-500/30">
      
      {/* ================= HEADER INTRO SECTION ================= */}
      <section className="relative flex w-full flex-col items-center justify-center overflow-hidden px-4 pt-32 pb-24 sm:px-6 lg:px-8">
        
        {/* Vibrant Multi-color Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-emerald-50" />
        <div className="absolute -left-20 -top-20 h-[600px] w-[600px] rounded-full bg-indigo-400/20 blur-[130px] mix-blend-multiply animate-[pulse_6s_ease-in-out_infinite] pointer-events-none" />
        <div className="absolute right-0 top-10 h-[700px] w-[700px] rounded-full bg-purple-400/30 blur-[140px] mix-blend-multiply animate-[pulse_7s_ease-in-out_infinite] pointer-events-none" />
        <div className="absolute left-1/2 bottom-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-400/20 blur-[120px] mix-blend-multiply pointer-events-none" />

        <div className="absolute inset-0 opacity-[0.4] [background-image:radial-gradient(theme(colors.indigo.400)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black_20%,transparent_90%)] pointer-events-none" />
        
        <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-6 duration-700 z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-md px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 border border-indigo-200 shadow-xl shadow-indigo-500/10 mb-8">
            <Sparkles className="h-4 w-4 stroke-[2.5]" />
            Democratizing Global Education
          </div>
          <h1 className="text-5xl font-black sm:text-7xl tracking-tight text-slate-950 leading-[1.1]">
            About <br />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 bg-clip-text text-transparent drop-shadow-sm">
              Opportunity AI
            </span>
          </h1>
          <p className="mt-8 text-lg sm:text-xl font-medium leading-relaxed text-slate-600 max-w-2xl">
            We believe that global educational mobility shouldn't be governed by bureaucratic hurdles. Our AI architecture bridges the gap between raw potential and verified funding institutions worldwide.
          </p>
        </div>
      </section>

      {/* ================= WHY THIS MATTERS (IMPORTANCE) ================= */}
      <section className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 -mt-10 z-20">
        <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-12 shadow-[0_20px_50px_-20px_rgba(79,70,229,0.2)] border border-white flex flex-col md:flex-row gap-12 items-center relative overflow-hidden">
          
          <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
          
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              <ShieldCheck className="h-4 w-4" />
              Transparency & Trust
            </div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900">
              Why This Page Is Crucial
            </h2>
            <p className="text-base text-slate-600 font-medium leading-relaxed">
              When users entrust us with their academic records, skill profiles, and career aspirations, establishing absolute trust is paramount. 
              This transparency ensures every applicant understands exactly how our AI operates, how data is protected, and why our matching algorithms are built to eliminate bias.
              We aren't just a search engine; we are a dedicated advocate for your global mobility.
            </p>
          </div>

          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-200 to-purple-200 rounded-[2rem] blur-xl opacity-60 animate-pulse" />
            <div className="relative bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 border border-white/60 shadow-[0_20px_50px_-20px_rgba(79,70,229,0.15)]">
               <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-2">
                   <div className="h-3 w-3 rounded-full bg-rose-400 shadow-sm" />
                   <div className="h-3 w-3 rounded-full bg-amber-400 shadow-sm" />
                   <div className="h-3 w-3 rounded-full bg-emerald-400 shadow-sm" />
                 </div>
                 <span className="text-xs font-black tracking-widest text-indigo-400 uppercase bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">System Integrity</span>
               </div>
               <div className="space-y-4">
                 {[
                   { label: 'Data Encryption', val: 'AES-256 Active', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                   { label: 'Bias Mitigation', val: 'Neural Audited', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                   { label: 'Matching Accuracy', val: '98.4% Verified', color: 'text-purple-600 bg-purple-50 border-purple-100' }
                 ].map((stat, i) => (
                   <div key={i} className="flex justify-between items-center border-b border-slate-100/60 pb-4">
                     <span className="text-sm font-bold text-slate-500">{stat.label}</span>
                     <span className={`text-xs font-black px-3 py-1 rounded-lg border shadow-sm ${stat.color}`}>{stat.val}</span>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FUNCTIONAL ARCHITECTURE ================= */}
      <section className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-6 shadow-sm border border-indigo-100">
            <Cpu className="h-6 w-6 stroke-[2]" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Functional Architecture</h2>
          <p className="mt-4 text-slate-500 font-medium max-w-2xl mx-auto">
            Four stages to deployment-ready optimization. Our infrastructure parses thousands of opportunities in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          
          <div className="hidden lg:block absolute top-1/2 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-indigo-100 via-purple-100 to-emerald-100 -translate-y-1/2 z-0" />

          {[
            {
              icon: UserPlus,
              step: '01',
              title: 'Identity Registration',
              desc: 'Establish your root account access parameters using protected cryptographic identity protocols safely in seconds.',
              color: 'from-blue-500 to-indigo-600',
              bg: 'bg-blue-50',
              text: 'text-blue-600'
            },
            {
              icon: FileText,
              step: '02',
              title: 'Profile Structuring',
              desc: 'Configure your core metadata parameters including university vectors, academic tracks, and geographical records.',
              color: 'from-indigo-500 to-purple-600',
              bg: 'bg-indigo-50',
              text: 'text-indigo-600'
            },
            {
              icon: Zap,
              step: '03',
              title: 'Skill Vector Mapping',
              desc: 'Select from a curated repository of master skill nodes managed and actively indexed by our core AI.',
              color: 'from-purple-500 to-fuchsia-600',
              bg: 'bg-purple-50',
              text: 'text-purple-600'
            },
            {
              icon: Globe,
              step: '04',
              title: 'Ecosystem Matching',
              desc: 'Allow our routing framework to match verified resource pools seamlessly against your explicit capabilities profile.',
              color: 'from-fuchsia-500 to-rose-600',
              bg: 'bg-fuchsia-50',
              text: 'text-fuchsia-600'
            }
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={index} 
                className="bg-white/80 backdrop-blur-xl border border-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-2 transition-all duration-300 relative group z-10"
              >
                <div className="absolute top-6 right-6 text-4xl font-black text-slate-50 group-hover:text-slate-100 select-none transition-colors -z-10">
                  {item.step}
                </div>
                
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${item.bg} ${item.text} mb-6 shadow-sm`}>
                  <Icon className="h-6 w-6 stroke-[2]" />
                </div>
                
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mb-3">
                  {item.title}
                </h3>
                <p className="text-sm font-medium leading-relaxed text-slate-500">
                  {item.desc}
                </p>

                <div className={`absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r ${item.color} transition-all duration-500 group-hover:w-full rounded-b-[2rem]`} />
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};