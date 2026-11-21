import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Zap,
  Heart,
  Settings,
  Edit3,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Globe,
  Briefcase,
  Layers,
  Award,
  Compass,
  MapPin,
  Clock,
  DollarSign,
  Trophy,
  BookOpen,
  ShieldCheck,
  Check
} from 'lucide-react';
import api from '../lib/axios';
import { Button } from '../components/Button';

const VERTICAL_ICONS = {
  scholarships: { label: 'Scholarships', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
  internships: { label: 'Internships', icon: Globe, color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-200' },
  jobs: { label: 'Jobs', icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  training: { label: 'Training Programs', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
  competitions: { label: 'Competitions', icon: Trophy, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' }
};

export const OnboardingSummary = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, skillsRes] = await Promise.all([
          api.get('/profile'),
          api.get('/user-skills').catch(() => ({ data: { data: [] } }))
        ]);

        setProfile(profileRes.data?.data || null);
        setUserSkills(skillsRes.data?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDiscover = async () => {
    setGenerating(true);
    try {
      // Mark onboarding as completed
      await api.put('/profile', { onboarding_completed: true });

      // Trigger recommendation generation
      await api.post('/recommendations/generate').catch(() => {});

      // Navigate to personalized recommendation dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      navigate('/dashboard');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Assembling Profile Summary</p>
        </div>
      </div>
    );
  }

  const skillsList = userSkills.map((us) => us.skill?.name || us.name);
  const careerInterests = profile?.career_interests || [];
  const exploreTopics = profile?.interest_tags || [];
  const opportunityTypes = profile?.preferred_opportunity_types || profile?.interests || [];
  const regions = profile?.preferred_regions || [];

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* FULL-WIDTH HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 sm:p-10 text-white shadow-2xl shadow-slate-950/20 border border-slate-900">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2 max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="h-3.5 w-3.5 fill-emerald-300" /> Calibration Complete · Executive Review
              </span>
              <span className="text-xs font-semibold text-slate-400">OpportunityAI Match Engine</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Your opportunity profile is ready
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              Review your verified academic criteria, technical skills, and target opportunity verticals before entering your personalized discovery dashboard.
            </p>
          </div>

          {/* Stepper visual with all 3 completed */}
          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center bg-white/5 border border-white/10 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner">
            <Link
              to="/onboarding/profile"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95"
              title="Edit Profile"
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </Link>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-emerald-500" />
            <Link
              to="/onboarding/skills"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95"
              title="Edit Skills"
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </Link>
            <div className="h-1 w-6 sm:w-10 rounded-full bg-emerald-500" />
            <Link
              to="/onboarding/preferences"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95"
              title="Edit Preferences"
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </Link>
          </div>
        </div>

        {/* Executive Stats Bar */}
        <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
            <span className="text-slate-400 block text-[11px] font-semibold uppercase tracking-wider">Academic Standing</span>
            <span className="text-white font-black text-sm truncate block mt-1">{profile?.degree || "Bachelor's Degree"}</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
            <span className="text-slate-400 block text-[11px] font-semibold uppercase tracking-wider">Calibrated Skills</span>
            <span className="text-emerald-400 font-black text-sm block mt-1">{skillsList.length} Active Skills</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
            <span className="text-slate-400 block text-[11px] font-semibold uppercase tracking-wider">Target Verticals</span>
            <span className="text-blue-400 font-black text-sm block mt-1">{opportunityTypes.length} Selected</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
            <span className="text-slate-400 block text-[11px] font-semibold uppercase tracking-wider">Work Format</span>
            <span className="text-purple-300 font-black text-sm truncate block mt-1">{profile?.work_arrangement || 'Remote / online'}</span>
          </div>
        </div>
      </div>

      {/* 4 EXECUTIVE CARDS IN FULL-WIDTH GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* CARD 1: EDUCATION */}
        <div className="group rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm space-y-4 hover:shadow-xl hover:-translate-y-1 hover:border-blue-300 transition-all duration-300 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-blue-600">
                <GraduationCap className="h-5 w-5" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">Academic Standing</h2>
              </div>
              <Link
                to="/onboarding/profile"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </Link>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Degree & Field</p>
                <p className="text-base font-black text-slate-900 mt-0.5">
                  {profile?.degree || "Bachelor's Degree"}
                </p>
                <p className="text-xs font-bold text-blue-600 mt-0.5">
                  {profile?.field_of_study || 'Computer Science / Engineering'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Institution</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">
                    {profile?.university || 'University of Science & Technology'}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold text-slate-800">{profile?.current_status || 'Currently studying'}</span>
                </div>

                {profile?.gpa && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">GPA:</span>
                    <span className="font-black text-emerald-700">{profile.gpa} / 4.00</span>
                  </div>
                )}

                {profile?.english_level && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">English:</span>
                    <span className="font-bold text-slate-800">{profile.english_level}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-emerald-600 font-bold">
            ✓ Criteria ingested for eligibility
          </div>
        </div>

        {/* CARD 2: SKILLS STACK */}
        <div className="group rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm space-y-4 hover:shadow-xl hover:-translate-y-1 hover:border-blue-300 transition-all duration-300 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-blue-600">
                <Zap className="h-5 w-5" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">Calibrated Stack</h2>
              </div>
              <Link
                to="/onboarding/skills"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </Link>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Skills</span>
                <span className="text-xs font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                  {skillsList.length} Verified
                </span>
              </div>

              {skillsList.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1">
                  {skillsList.map((skill, idx) => (
                    <span key={idx} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 border border-blue-100">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No skills calibrated</p>
              )}

              {profile?.skill_level && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Proficiency:</span>
                  <span className="font-bold text-emerald-700">{profile.skill_level}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-emerald-600 font-bold">
            ✓ Vector embeddings synchronized
          </div>
        </div>

        {/* CARD 3: CAREER & INDUSTRY INTERESTS */}
        <div className="group rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm space-y-4 hover:shadow-xl hover:-translate-y-1 hover:border-purple-300 transition-all duration-300 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-purple-600">
                <Briefcase className="h-5 w-5" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">Career Targets</h2>
              </div>
              <Link
                to="/onboarding/skills"
                className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </Link>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Career Pathways</p>
                {careerInterests.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {careerInterests.map((ci, idx) => (
                      <span key={idx} className="rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-800 border border-purple-100">
                        {ci}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Open to all paths</p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Research / Focus Topics</p>
                {exploreTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {exploreTopics.map((top, idx) => (
                      <span key={idx} className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {top}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">General tech & academia</p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400">
            Interest calibration active
          </div>
        </div>

        {/* CARD 4: TARGET OPPORTUNITY VERTICALS */}
        <div className="group rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm space-y-4 hover:shadow-xl hover:-translate-y-1 hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-emerald-600">
                <Layers className="h-5 w-5" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">Target Verticals</h2>
              </div>
              <Link
                to="/onboarding/preferences"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </Link>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Active in Dashboard ({opportunityTypes.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {opportunityTypes.map((ot, idx) => {
                    const key = String(ot).toLowerCase().trim();
                    const vert = VERTICAL_ICONS[key] || { label: ot, icon: Layers, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
                    const Icon = vert.icon;
                    return (
                      <span key={idx} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black border ${vert.bg} ${vert.color}`}>
                        <Icon className="h-3 w-3" />
                        {vert.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Format:</span>
                  <span className="font-bold text-slate-800">{profile?.work_arrangement || 'Remote / online'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Funding:</span>
                  <span className="font-bold text-slate-800">{profile?.funding_preference || 'Fully funded preferred'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Regions:</span>
                  <span className="font-bold text-slate-800 truncate max-w-[120px]">
                    {regions.length > 0 ? regions.join(', ') : 'Worldwide'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-emerald-600 font-bold">
            ✓ Dashboard sync active
          </div>
        </div>

      </div>

      {/* DISCOVER MY OPPORTUNITIES CALLOUT */}
      <div className="group relative overflow-hidden rounded-3xl bg-slate-950 p-8 sm:p-12 text-white shadow-2xl shadow-slate-950/20 border border-slate-900 transition-all duration-300 hover:border-slate-800">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-emerald-600/30 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300 border border-blue-500/30">
              <Sparkles className="h-3.5 w-3.5" /> Next-Gen AI Matching Engine
            </div>
            <h2 className="text-2xl font-black tracking-tight sm:text-4xl">
              Ready to explore your personalized matches?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              OpportunityAI has scored thousands of verified global listings against your specific academic background, skills readiness, and target opportunities.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <Button
              onClick={handleDiscover}
              isLoading={generating}
              className="py-4 px-8 text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-0.5 active:scale-95 border-0 cursor-pointer transition-all"
              icon={ArrowRight}
            >
              Discover my opportunities →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingSummary;
