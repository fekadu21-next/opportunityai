import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ExternalLink,
  GraduationCap,
  Briefcase,
  Globe2,
  Banknote,
  Calendar,
  CheckCircle2,
  Sparkles,
  Filter,
  X,
  Bookmark,
  Share2,
  Clock,
  ChevronRight,
  Zap,
  Building2,
  Info,
  Tag,
  Loader2,
  ShieldCheck,
  Trophy,
  BookOpen
} from 'lucide-react';
import api from '../lib/axios';
import {
  describeDeadline,
  describeLocation,
  describeEligibility,
  eligibilityBadgeStyle,
  ELIGIBILITY_HINTS,
} from '../lib/opportunityDisplay';
import { useAuth } from '../context/AuthContext';

const CATEGORY_LABELS = {
  scholarships: 'Scholarships',
  scholarship: 'Scholarships',
  internships: 'Internships',
  internship: 'Internships',
  jobs: 'Jobs',
  job: 'Jobs',
  training: 'Training Programs',
  trainings: 'Training Programs',
  'training-programs': 'Training Programs',
  competitions: 'Competitions',
  competition: 'Competitions',
};

const TYPE_LABELS = {
  undergraduate: 'Undergraduate',
  master: "Master's Degree",
  phd: 'PhD & Doctoral',
  national: 'National (Ethiopia)',
  international: 'International (Abroad)',
  all: 'All Scopes',
};

/** The other scope for the same category, used by the empty state. */
const OPPOSITE_TYPE = { national: 'international', international: 'national' };

// Preset search examples for quick filtering
const SEARCH_EXAMPLES = [
  'Full Stack Development jobs',
  'AWS Cloud Training Programs',
  'Global Student Hackathons',
  'EAII AI Training Fellowship',
  'Fully Funded Scholarship Germany',
  'Software Engineering Internships',
  'NASA Space Apps Challenge',
];

export const OpportunityList = () => {
  const { category, type } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q');
  const navigate = useNavigate();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState(q || '');
  const [opportunities, setOpportunities] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [searchMessage, setSearchMessage] = useState('');
  const [historicalFallback, setHistoricalFallback] = useState(false);

  const handleDetailClick = (id) => {
    if (!user) {
      alert('Please log in to view full opportunity details.');
      navigate('/login');
      return;
    }
    navigate(`/opportunity/${id}`);
  };

  const pageTitle = useMemo(() => {
    if (searchQuery && q) {
      return `Results for "${searchQuery}"`;
    }
    const catLabel = category ? (CATEGORY_LABELS[category] || category) : '';
    const typeLabel = type ? (TYPE_LABELS[type] || type) : '';
    if (catLabel && typeLabel) {
      return `${typeLabel} ${catLabel}`;
    }
    if (catLabel) {
      return catLabel;
    }
    return 'Explore Opportunities';
  }, [searchQuery, q, category, type]);

  useEffect(() => {
    if (q) {
      setSearchQuery(q);
    } else if (category || type) {
      setSearchQuery('');
    }
  }, [category, type, q]);

  const fetchOpportunities = async (searchText, options = {}) => {
    const { background = false } = options;
    if (!background) {
      setLoading(true);
      setSearchMessage('');
      setHistoricalFallback(false);
    }
    try {
      const params = new URLSearchParams();
      if (searchText) {
        params.append('q', searchText);
      }
      if (category) {
        params.append('category', category);
      }
      if (type) {
        params.append('type', type);
      }

      if (params.toString()) {
        const response = await api.get(`/search?${params.toString()}`);
        setOpportunities(response.data.data || []);
        setHistoricalFallback(!!response.data.historical_fallback);
        
        // Only show searching message if backend explicitly indicates sources are being searched
        // Backend only sets this to true in async mode (sync mode completes before response)
        if (response.data.searching_sources && !background) {
          setSearchMessage(response.data.message || 'Searching additional sources...');
        } else {
          setSearchMessage('');
        }
      } else {
        const response = await api.get('/opportunities');
        setOpportunities(response.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch opportunities', error);
      setOpportunities([]);
    } finally {
      if (!background) {
        setLoading(false);
      }
    }
  };

  // While web discovery is running in background (async mode), poll until the
  // backend reports the newly discovered results are ready.
  // Skip polling if sync mode is enabled (discovery completes before response).
  const pollInFlightRef = useRef(false);
  const pollCountRef = useRef(0);

  useEffect(() => {
    if (!searchMessage) {
      pollCountRef.current = 0;
      return undefined;
    }

    const id = setInterval(async () => {
      if (pollInFlightRef.current || pollCountRef.current >= 10) return;
      pollInFlightRef.current = true;
      pollCountRef.current += 1;
      try {
        await fetchOpportunities(q || '', { background: true });
      } finally {
        pollInFlightRef.current = false;
      }
    }, 8000); // Poll every 8 seconds instead of 12

    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchMessage, q, category, type]);

  useEffect(() => {
    fetchOpportunities(q || '');
  }, [category, type, q]);

  const executeSearch = (queryText) => {
    const trimmed = queryText.trim();
    setSearchQuery(trimmed);
    setSearchParams(trimmed ? { q: trimmed } : {});
    fetchOpportunities(trimmed);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };

  const handlePresetClick = (example) => {
    setSearchQuery(example);
    executeSearch(example);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
    fetchOpportunities('');
  };

  const toggleSaveOpportunity = (id, e) => {
    e.stopPropagation();
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleShare = (id, title, e) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/opportunity/${id}`;
    if (navigator.share) {
      navigator.share({
        title: title,
        url: shareUrl,
      }).catch(() => { });
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const resolveApplyUrl = (opportunity) =>
    opportunity.apply_url || opportunity.official_url || opportunity.source_url;

  const handleApply = async (opportunity, e) => {
    e.stopPropagation();
    if (appliedIds.has(opportunity.id)) return;

    const publicUrl = resolveApplyUrl(opportunity);

    try {
      const res = await api.post(`/opportunities/${opportunity.id}/apply`);
      setAppliedIds((prev) => new Set(prev).add(opportunity.id));

      const url = res.data.url || publicUrl;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        alert('No application link provided for this opportunity.');
      }
    } catch (error) {
      console.error('Failed to track application', error);
      if (error.response?.status === 401) {
        alert('Please login to apply to opportunities.');
        navigate('/login');
        return;
      }
      if (publicUrl) {
        window.open(publicUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const getCategoryBadgeStyle = (catName) => {
    if (!catName) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    const n = catName.toLowerCase();
    if (n.includes('scholarship')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (n.includes('internship')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (n.includes('job')) return 'bg-teal-50 text-teal-700 border-teal-200';
    if (n.includes('training')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (n.includes('competition') || n.includes('contest') || n.includes('hackathon')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const getIcon = (catName) => {
    if (!catName) return Globe2;
    const n = catName.toLowerCase();
    if (n.includes('scholarship')) return GraduationCap;
    if (n.includes('internship')) return Briefcase;
    if (n.includes('job')) return Building2;
    if (n.includes('training')) return BookOpen;
    if (n.includes('competition') || n.includes('contest') || n.includes('hackathon')) return Trophy;
    return Globe2;
  };

  const verificationLabel = (status) => ({
    verified: 'Verified',
    trusted: 'Trusted source',
    needs_verification: 'Pending verification',
    suspicious: 'Suspicious',
  }[status] || status);

  // A browse page with no rows is usually a discovery gap rather than a real
  // "nothing exists" answer, so say which page is empty and point at the other
  // scope instead of leaving the user on a dead end.
  const emptyStateCopy = useMemo(() => {
    if (searchQuery && q) {
      return {
        title: 'No matching opportunities found',
        body: `We could not find any result for "${searchQuery}". Try different keywords, or pick one of the popular searches above.`,
      };
    }

    const catLabel = category ? CATEGORY_LABELS[category] : null;
    const typeLabel = type ? TYPE_LABELS[type] : null;

    if (catLabel && typeLabel) {
      return {
        title: `No ${typeLabel.toLowerCase()} ${catLabel.toLowerCase()} listed yet`,
        body: `Nothing has been verified for ${typeLabel} ${catLabel} so far. We keep scanning employer and university pages in the background — check back shortly, or browse the other scope below.`,
      };
    }

    return {
      title: 'No matching opportunities found',
      body: 'We could not find any results matching your search. Try different keywords or click one of the popular search terms above.',
    };
  }, [searchQuery, q, category, type]);

  const alternateScopePath =
    category && type && OPPOSITE_TYPE[type]
      ? `/${category}/${OPPOSITE_TYPE[type]}`
      : null;

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans relative overflow-hidden pb-20">

      {/* SOFT LIGHT BACKGROUND ACCENTS */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] pointer-events-none opacity-60">
        <div className="absolute top-[-80px] left-[10%] w-[400px] h-[400px] bg-emerald-200/50 rounded-full blur-[120px]" />
        <div className="absolute top-[40px] right-[10%] w-[380px] h-[380px] bg-teal-200/40 rounded-full blur-[110px]" />
      </div>

      {/* LIGHT GRID PATTERN */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f080_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f080_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8">

        {/* HERO HEADER */}
        <div className="text-center pt-4 pb-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-semibold mb-5 border border-emerald-300/60 shadow-sm">
            <Sparkles className="h-4 w-4 text-emerald-600 animate-pulse" />
            <span className="tracking-wide uppercase text-[11px]">AI-Powered Career Portal</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 mb-4">
            {pageTitle.includes('"') ? (
              pageTitle
            ) : (
              <>
                Unlock Your Next <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">{pageTitle}</span>
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover fully funded scholarships, global tech internships, and high-impact career positions tailored specifically for your profile.
          </p>

          {/* QUICK STATS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mt-7 p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center justify-center gap-2 py-1">
              <Zap className="h-4 w-4 text-emerald-600" />
              <span className="text-xs text-slate-600"><strong className="text-slate-900 font-bold">100%</strong> Verified</span>
            </div>
            <div className="flex items-center justify-center gap-2 py-1">
              <Zap className="h-4 w-4 text-amber-500" />
              <span className="text-xs text-slate-600"><strong className="text-slate-900 font-bold">Direct</strong> Application</span>
            </div>
            <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 py-1">
              <Globe2 className="h-4 w-4 text-cyan-600" />
              <span className="text-xs text-slate-600"><strong className="text-slate-900 font-bold">Global</strong> Scope</span>
            </div>
          </div>
        </div>

        {/* SEARCH BAR & EXAMPLES */}
        <div className="max-w-3xl mx-auto mb-10 relative z-10">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative flex items-center rounded-2xl bg-white shadow-xl shadow-slate-200/60 border border-slate-200 p-2 transition-all focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10">

              <button
                type="submit"
                title="Click to search"
                className="pl-4 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
              >
                <Search className="h-5 w-5" />
              </button>

              <input
                type="text"
                className="w-full bg-transparent pl-3 pr-8 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                placeholder="Search by role, framework, country, or university..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="p-1.5 mr-1 text-slate-400 hover:text-slate-700 rounded-full transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold tracking-wide transition-all shadow-md shadow-emerald-600/20 active:scale-95 shrink-0"
              >
                <span>Search</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* SEARCH SUGGESTIONS & ROUTE BADGES */}
          <div className="mt-4 px-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 shrink-0">
                <Tag className="h-3.5 w-3.5 text-emerald-600" /> Popular Searches:
              </span>
              {SEARCH_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => handlePresetClick(example)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 border ${searchQuery.toLowerCase() === example.toLowerCase()
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/30 font-bold'
                    : 'bg-white hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border-slate-200 hover:border-emerald-300'
                    }`}
                >
                  {example}
                </button>
              ))}
            </div>

            {/* CATEGORY SELECTOR PILLS */}
            <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {[
                { id: 'all', label: 'All Opportunities', path: '/search', icon: Globe2 },
                { id: 'scholarships', label: 'Scholarships', path: '/scholarships/undergraduate', icon: GraduationCap },
                { id: 'internships', label: 'Internships', path: '/internships/national', icon: Briefcase },
                { id: 'jobs', label: 'Jobs', path: '/jobs/national', icon: Building2 },
                { id: 'training', label: 'Training Programs', path: '/training/national', icon: BookOpen },
                { id: 'competitions', label: 'Competitions', path: '/competitions/national', icon: Trophy },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isSelected = (!category && tab.id === 'all') || (category && (category === tab.id || (tab.id === 'training' && category.includes('train')) || (tab.id === 'competitions' && category.includes('compet'))));
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigate(tab.path)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/30 font-bold'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SCOPE SELECTOR PILLS (For categories that have National / International scopes) */}
            {category && (
              <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                  Scope:
                </span>
                {category.includes('scholarship') ? (
                  [
                    { id: 'all', label: 'All Levels', path: `/${category}` },
                    { id: 'undergraduate', label: 'Undergraduate', path: `/${category}/undergraduate` },
                    { id: 'master', label: "Master's Degree", path: `/${category}/master` },
                    { id: 'phd', label: 'PhD & Doctoral', path: `/${category}/phd` },
                  ].map((s) => {
                    const isScopeActive = (!type && s.id === 'all') || (type === s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => navigate(s.path)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 border ${
                          isScopeActive
                            ? 'bg-purple-600 text-white border-purple-600 shadow-sm font-semibold'
                            : 'bg-white/80 hover:bg-purple-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })
                ) : (
                  [
                    { id: 'all', label: 'All Scopes', path: `/${category}` },
                    { id: 'national', label: 'National (Ethiopia)', path: `/${category}/national` },
                    { id: 'international', label: 'International (Abroad)', path: `/${category}/international` },
                  ].map((s) => {
                    const isScopeActive = (!type && s.id === 'all') || (type === s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => navigate(s.path)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 border ${
                          isScopeActive
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm font-semibold'
                            : 'bg-white/80 hover:bg-emerald-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* WEB DISCOVERY LOADING STATE */}
        {searchMessage && (
          <div className="max-w-5xl mx-auto mb-6">
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
              <span>{searchMessage}</span>
            </div>
          </div>
        )}


        {/* LOADING SKELETON */}
        {loading ? (
          <div className="space-y-4 max-w-5xl mx-auto">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse flex flex-col md:flex-row gap-6 items-start shadow-sm"
              >
                <div className="h-16 w-16 rounded-2xl bg-slate-100 shrink-0" />
                <div className="flex-1 w-full space-y-3">
                  <div className="h-6 bg-slate-100 rounded-lg w-2/3" />
                  <div className="h-4 bg-slate-100 rounded-lg w-1/3" />
                  <div className="h-12 bg-slate-100 rounded-lg w-full" />
                  <div className="flex gap-4 pt-2">
                    <div className="h-4 bg-slate-100 rounded w-24" />
                    <div className="h-4 bg-slate-100 rounded w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : opportunities.length === 0 ? (
          /* EMPTY STATE */
          <div className="text-center py-16 px-6 bg-white rounded-3xl border border-slate-200 max-w-2xl mx-auto shadow-md">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 mb-4">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{emptyStateCopy.title}</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
              {emptyStateCopy.body}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {(q || searchQuery) && (
                <button
                  onClick={clearSearch}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200 transition-all"
                >
                  Reset Search
                </button>
              )}
              {alternateScopePath && (
                <button
                  onClick={() => navigate(alternateScopePath)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold border border-slate-900 transition-all"
                >
                  Browse {TYPE_LABELS[OPPOSITE_TYPE[type]]}
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* LIST OF OPPORTUNITIES */
          <div className="space-y-4 max-w-5xl mx-auto relative z-10">

            <div className="flex items-center justify-between px-2 mb-2 text-xs text-slate-500 font-medium">
              <span>Showing <strong className="text-emerald-700 font-bold">{opportunities.length}</strong> available listings</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Real-time feed</span>
            </div>

            {opportunities.map((item) => {
              const Icon = getIcon(item.category?.name);
              const isApplied = appliedIds.has(item.id);
              const isSaved = savedIds.has(item.id);
              const deadlineInfo = describeDeadline(item);
              const deadlineClosed = deadlineInfo.kind === 'closed';
              const eligibility = item.ethiopian_eligibility ?? 'unknown';
              const badgeClass = getCategoryBadgeStyle(item.category?.name);

              return (
                <div
                  key={item.id}
                  onClick={() => handleDetailClick(item.id)}
                  className={`group relative bg-white hover:bg-gradient-to-br hover:from-white hover:to-slate-50/80 rounded-2xl border transition-all duration-300 ease-out p-6 sm:p-7 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 active:scale-[0.99] cursor-pointer overflow-hidden ${isApplied
                    ? 'border-emerald-400 bg-emerald-50/20 shadow-emerald-500/5'
                    : 'border-slate-200/90 hover:border-emerald-400'
                    }`}
                >
                  <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">

                    {/* CATEGORY ICON */}
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 group-hover:scale-110 group-hover:rotate-1 shadow-sm ${isApplied
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-emerald-50/80 border-emerald-200 text-emerald-600 group-hover:bg-emerald-100/90'
                        }`}
                    >
                      <Icon className="h-8 w-8 stroke-[1.75]" />
                    </div>

                    {/* MAIN CONTENT AREA */}
                    <div className="flex-1 w-full">

                      {/* BADGES & UTILITY ACTIONS */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-3 py-0.5 rounded-md text-[11px] font-bold border uppercase tracking-wider ${badgeClass}`}>
                            {item.category?.name || 'General'}
                          </span>

                          {item.degree && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                              <GraduationCap className="h-3 w-3 text-emerald-600" />
                              {item.degree}
                            </span>
                          )}

                          {item.location_type && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {item.location_type}
                            </span>
                          )}
                        </div>

                        {/* BOOKMARK & SHARE */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Save Opportunity"
                            onClick={(e) => toggleSaveOpportunity(item.id, e)}
                            className={`p-2 rounded-xl transition-all ${isSaved
                              ? 'bg-amber-100 text-amber-700 border border-amber-300'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                              }`}
                          >
                            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-amber-500' : ''}`} />
                          </button>

                          <button
                            type="button"
                            title="Share Opportunity"
                            onClick={(e) => handleShare(item.id, item.title, e)}
                            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all relative"
                          >
                            <Share2 className="h-4 w-4" />
                            {copiedId === item.id && (
                              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-md">
                                Copied!
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* TITLE & ORGANIZATION */}
                      <div className="mb-3">
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                          {item.title}
                        </h3>
                        {item.organization?.name && item.organization.name !== 'Unknown Organization' && (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mt-1">
                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                            <span>{item.organization.name}</span>
                          </div>
                        )}
                      </div>

                      {/* DESCRIPTION */}
                      {item.description && (
                        <p className="text-xs sm:text-sm text-slate-600 mb-5 line-clamp-2 leading-relaxed font-normal">
                          {item.description}
                        </p>
                      )}

                      {/* FOOTER & METADATA */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">

                        <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="text-slate-700 font-medium">{describeLocation(item)}</span>
                          </div>

                          {(item.funding || item.salary) && (
                            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                              <Banknote className="h-3.5 w-3.5" />
                              <span>{item.funding || item.salary}</span>
                            </div>
                          )}

                          {item.study_field && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {item.study_field}
                            </span>
                          )}

                          <div
                            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${eligibilityBadgeStyle(eligibility)}`}
                            title={ELIGIBILITY_HINTS[eligibility] ?? ELIGIBILITY_HINTS.unknown}
                          >
                            <Globe2 className="h-3 w-3" />
                            <span>{describeEligibility(eligibility)}</span>
                          </div>

                          {item.verification_status && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                              <ShieldCheck className="h-3 w-3" />
                              {verificationLabel(item.verification_status)}
                            </span>
                          )}

                          {deadlineClosed && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-red-50 text-red-700 border border-red-300 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Deadline Passed
                            </span>
                          )}

                          <div
                            className={`flex items-center gap-1.5 font-medium ${deadlineClosed
                              ? 'text-red-600'
                              : deadlineInfo.isUrgent
                                ? 'text-amber-700 font-semibold'
                                : deadlineInfo.kind === 'none'
                                  ? 'text-slate-400'
                                  : 'text-slate-500'
                              }`}
                            title={
                              deadlineInfo.kind === 'none'
                                ? 'The source page did not publish a closing date. Confirm it on the official page before applying.'
                                : undefined
                            }
                          >
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Deadline: {deadlineInfo.text}</span>
                            {deadlineInfo.isUrgent && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200">
                                Closing Soon
                              </span>
                            )}
                          </div>
                        </div>

                        {/* CTAS */}
                        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDetailClick(item.id);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-4 py-2 rounded-xl transition-all"
                          >
                            <Info className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleApply(item, e)}
                            disabled={isApplied || deadlineClosed}
                            title={
                              deadlineClosed
                                ? 'This listing deadline has passed'
                                : deadlineInfo.kind === 'none'
                                  ? 'No deadline published — confirm it on the official page'
                                  : 'Apply to this opportunity'
                            }
                            className={`inline-flex items-center gap-1.5 text-xs font-bold px-5 py-2 rounded-xl transition-all shadow-sm ${deadlineClosed
                              ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed'
                              : isApplied
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-95'
                              }`}
                          >
                            {deadlineClosed ? (
                              <>
                                <Clock className="h-3.5 w-3.5" />
                                <span>Deadline Passed</span>
                              </>
                            ) : isApplied ? (
                              <>
                                <span>Applied</span>
                                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                              </>
                            ) : (
                              <>
                                <span>Apply Officially</span>
                                <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
                              </>
                            )}
                          </button>
                        </div>

                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default OpportunityList;