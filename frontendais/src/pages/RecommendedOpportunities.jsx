import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Briefcase,
  Globe2,
  Zap,
  Building2,
  Tag,
  Bookmark,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  AlertCircle,
  MapPin,
  Banknote,
  CheckCircle2,
  Share2,
  Clock,
  Info,
  Trophy,
  BookOpen
} from 'lucide-react';
import api from '../lib/axios';
import { describeDeadline, describeLocation } from '../lib/opportunityDisplay';
import { useAuth } from '../context/AuthContext';

export const RecommendedOpportunities = ({
  userProfile,
  userSkills = [],
  savedIdsSet = new Set(),
  handleToggleSave
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);

  // Fetch recommendations from API
  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/recommendations');
      const data = res.data?.data || res.data || [];
      setRecommendations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
      setError(err.response?.data?.message || 'Failed to load recommendations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  // Record item view and navigate to detail page
  const handleOpportunityClick = async (recItem, opportunityId, e) => {
    if (e) e.stopPropagation();
    
    if (!user) {
      alert('Please log in to view full opportunity details.');
      navigate('/login');
      return;
    }
    
    try {
      const targetId = recItem.id || opportunityId;
      await api.put(`/recommendations/${targetId}/view`);
    } catch (err) {
      console.error('Failed to mark recommendation as viewed:', err);
    } finally {
      navigate(`/opportunity/${opportunityId}`);
    }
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

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-slate-500 font-medium animate-pulse flex flex-col items-center justify-center gap-2">
        <Sparkles className="h-5 w-5 text-emerald-500 animate-spin" />
        Fetching tailored recommendations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-red-50/50 rounded-2xl border border-red-100 space-y-3">
        <AlertCircle className="h-6 w-6 text-red-500 mx-auto" />
        <p className="text-xs text-red-600 font-medium">{error}</p>
        <button
          onClick={fetchRecommendations}
          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50/70 rounded-2xl border border-slate-200/80 p-6 space-y-3">
        <Layers className="h-8 w-8 text-slate-400 mx-auto" />
        <p className="text-sm font-bold text-slate-700">No recommendations available</p>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          We haven't found any matches for your profile yet. Make sure to complete your profile to receive automatic AI recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative z-10">
      <div className="flex items-center justify-between px-2 mb-2 text-xs text-slate-500 font-medium">
        <span>Showing <strong className="text-emerald-700 font-bold">{recommendations.length}</strong> tailored matches</span>
        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Auto-updated</span>
      </div>

      {recommendations.map((recItem) => {
        const item = recItem.opportunity || recItem;
        const Icon = getIcon(item.category?.name);
        const isApplied = appliedIds.has(item.id);
        const isSaved = savedIdsSet.has(item.id);
        const deadlineInfo = describeDeadline(item);
        const badgeClass = getCategoryBadgeStyle(item.category?.name);
        const score = recItem.match_score ?? recItem.score ?? 0;

        return (
          <div
            key={recItem.id || item.id}
            onClick={(e) => handleOpportunityClick(recItem, item.id, e)}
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

                    {score > 0 && (
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center gap-1 ml-auto sm:ml-2">
                        <Zap className="h-3.5 w-3.5 fill-emerald-500 text-emerald-500" /> {Math.round(score)}% Match
                      </span>
                    )}
                  </div>

                  {/* BOOKMARK & SHARE */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Save Opportunity"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSave(item, e);
                      }}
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

                {/* MATCH REASON BANNER */}
                {recItem.reason && (
                  <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{recItem.reason}</span>
                  </div>
                )}

                {/* TITLE & ORGANIZATION */}
                <div className="mb-3">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {item.title}
                  </h3>
                  {item.organization?.name && item.organization.name !== 'Unknown Organization' && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mt-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      <span>{item.organization.name}</span>
                      {item.country?.name && (
                        <>
                          <span>·</span>
                          <span className="text-slate-600 font-semibold">{item.country.name}</span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Skills / Tags chips */}
                  {Array.isArray(item.tags) && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {item.tags.slice(0, 5).map((t, idx) => (
                        <span key={idx} className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {t}
                        </span>
                      ))}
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

                    <div className={`flex items-center gap-1.5 font-medium ${deadlineInfo.isUrgent ? 'text-amber-700 font-semibold' : 'text-slate-500'
                      }`}>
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
                      onClick={(e) => handleOpportunityClick(recItem, item.id, e)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-xl transition-all cursor-pointer"
                    >
                      <span>View details →</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleApply(item, e)}
                      disabled={isApplied}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-5 py-2 rounded-xl transition-all shadow-sm ${isApplied
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-95'
                        }`}
                    >
                      {isApplied ? (
                        <>
                          <span>Applied</span>
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        </>
                      ) : (
                        <>
                          <span>Apply Now</span>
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
  );
};

export default RecommendedOpportunities;