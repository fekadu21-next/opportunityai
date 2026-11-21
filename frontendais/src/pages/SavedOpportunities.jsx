import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Briefcase,
  Globe2,
  Bookmark,
  ExternalLink,
  MapPin,
  Trash2,
  Trophy,
  BookOpen,
  Building2
} from 'lucide-react';
import api from '../lib/axios';
import { describeLocation } from '../lib/opportunityDisplay';

// 6 Detailed Saved Opportunities
const DUMMY_SAVED = [
  {
    id: 201,
    title: 'DAAD Helmut-Schmidt Master Scholarship',
    organization: { name: 'DAAD Germany' },
    category: { name: 'Scholarship' },
    degree: 'Master',
    country: { name: 'Germany' },
    funding: 'Fully Funded + €934 Monthly Allowance',
    deadline: '2026-11-30',
    description: 'Scholarship program for future leaders in tech management, public policy, and digital governance.',
    apply_url: 'https://www.daad.de'
  },
  {
    id: 202,
    title: 'Full Stack Web Developer (React & Laravel)',
    organization: { name: 'Etsy Inc.' },
    category: { name: 'Job' },
    degree: 'Bachelor',
    country: { name: 'United States (Remote)' },
    funding: '$95,000 - $120,000 / year',
    deadline: '2026-08-20',
    description: 'Develop dynamic merchant dashboards and e-commerce RESTful APIs using React and Laravel framework.',
    apply_url: 'https://careers.etsy.com'
  },
  {
    id: 203,
    title: 'Erasmus Mundus Joint Master in Cybersecurity & Web Systems',
    organization: { name: 'EU Commission' },
    category: { name: 'Scholarship' },
    degree: 'Master',
    country: { name: 'France, Finland, Italy' },
    funding: '100% Tuition + Travel Grant + Stipend',
    deadline: '2026-12-15',
    description: 'Multi-university international European master program focusing on distributed software engineering and security.',
    apply_url: 'https://erasmus-plus.ec.europa.eu'
  },
  {
    id: 204,
    title: 'Junior Mobile Engineer (React Native & SQLite)',
    organization: { name: 'FinTech Hub Ltd' },
    category: { name: 'Job' },
    degree: 'Bachelor',
    country: { name: 'London, UK (Hybrid)' },
    funding: '£48,000 / year',
    deadline: '2026-09-05',
    description: 'Build offline-first financial transaction tools with local database synchronization and responsive UI elements.',
    apply_url: 'https://fintechhub.io/jobs'
  },
  {
    id: 205,
    title: 'Open Source Software Engineering Mentorship',
    organization: { name: 'Linux Foundation' },
    category: { name: 'Mentorship' },
    degree: 'Undergraduate / Graduate',
    country: { name: 'Global / Remote' },
    funding: '$3,000 Stipend',
    deadline: '2026-08-28',
    description: 'Work directly with core maintainers on cloud native web tooling and developer experience optimization.',
    apply_url: 'https://lfx.linuxfoundation.org'
  },
  {
    id: 206,
    title: 'Rotary Peace & Tech Leadership Fellowship',
    organization: { name: 'Rotary International' },
    category: { name: 'Fellowship' },
    degree: 'Master',
    country: { name: 'Japan / International' },
    funding: 'Fully Funded',
    deadline: '2026-10-31',
    description: 'Fully funded fellowship opportunity for tech-driven social impact leaders and digital system innovators.',
    apply_url: 'https://www.rotary.org'
  }
];

export const SavedOpportunities = ({ savedOpportunities = [], setSavedOpportunities, handleToggleSave, setActiveTab }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(savedOpportunities.length === 0);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const res = await api.get('/saved-opportunities');
        if (res.data?.data && res.data.data.length > 0) {
          setSavedOpportunities(res.data.data);
        } else if (savedOpportunities.length === 0) {
          setSavedOpportunities(DUMMY_SAVED);
        }
      } catch (error) {
        console.warn('Using Saved Opportunities fallback data.');
        if (savedOpportunities.length === 0) {
          setSavedOpportunities(DUMMY_SAVED);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, []);

  const getCategoryIcon = (catName) => {
    if (!catName) return Globe2;
    const name = catName.toLowerCase();
    if (name.includes('scholarship')) return GraduationCap;
    if (name.includes('internship')) return Briefcase;
    if (name.includes('job')) return Building2;
    if (name.includes('training')) return BookOpen;
    if (name.includes('competition') || name.includes('contest') || name.includes('hackathon')) return Trophy;
    return Globe2;
  };

  if (loading) {
    return (
      <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
        Loading saved items...
      </div>
    );
  }

  if (savedOpportunities.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        <Bookmark className="h-8 w-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-700">No saved opportunities yet</p>
        <button
          onClick={() => setActiveTab('recommended')}
          className="mt-4 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors"
        >
          Browse Recommended
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {savedOpportunities.map((item) => {
        const Icon = getCategoryIcon(item.category?.name);
        return (
          <div
            key={item.id}
            onClick={() => navigate(`/opportunity/${item.id}`)}
            className="group bg-white hover:bg-gradient-to-br hover:from-white hover:to-slate-50/80 rounded-2xl border border-slate-200/90 p-5 transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex flex-col md:flex-row gap-5 items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/60 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-1">
                  <Icon className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-800 uppercase tracking-wider">
                      {item.category?.name || 'Saved'}
                    </span>
                    {item.funding && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                        {item.funding}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 pt-1 font-normal leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleToggleSave(item, e)}
                    className="p-2.5 rounded-xl border border-red-200 bg-red-50/60 text-red-600 hover:bg-red-100 transition-colors"
                    title="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <a
                    href={item.apply_url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    Apply <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {describeLocation(item)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SavedOpportunities;