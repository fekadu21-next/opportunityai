import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, ExternalLink, GraduationCap, Briefcase, Globe2, Banknote, Calendar, Activity, CheckCircle2 } from 'lucide-react';
import api from '../lib/axios';

import { AuthProvider, useAuth } from '../context/AuthContext';

const CATEGORY_LABELS = {
  scholarships: 'Scholarships',
  internships: 'Internships',
  jobs: 'Jobs',
};

const TYPE_LABELS = {
  undergraduate: 'Undergraduate',
  master: "Master's",
  phd: 'PhD',
  national: 'National (Ethiopia)',
  international: 'International (Abroad)',
};

export const OpportunityList = () => {
  const { category, type } = useParams();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q');
  const navigate = useNavigate();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState(q || '');
  const [opportunities, setOpportunities] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const handleDetailClick = (id) => {
    if (!user) {
      alert('Please login to view opportunity details.');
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
    return 'All Opportunities';
  }, [searchQuery, q, category, type]);

  useEffect(() => {
    if (q) {
      setSearchQuery(q);
    } else if (category || type) {
      setSearchQuery('');
    }
  }, [category, type, q]);

  const fetchOpportunities = async (searchText) => {
    setLoading(true);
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
      } else {
        const response = await api.get('/opportunities');
        setOpportunities(response.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch opportunities', error);
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities(q || '');
  }, [category, type, q]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    await fetchOpportunities(searchQuery.trim());
  };

  const resolveApplyUrl = (opportunity) =>
    opportunity.apply_url || opportunity.official_url || opportunity.source_url;

  const handleApply = async (opportunity) => {
    if (appliedIds.has(opportunity.id)) return;

    const publicUrl = resolveApplyUrl(opportunity);

    try {
      const res = await api.post(`/opportunities/${opportunity.id}/apply`);
      setAppliedIds((prev) => new Set(prev).add(opportunity.id));

      const url = res.data.url || publicUrl;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        alert('No application URL provided for this opportunity.');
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

  const getIcon = (catName) => {
    if (!catName) return Globe2;
    const n = catName.toLowerCase();
    if (n.includes('scholarship')) return GraduationCap;
    if (n.includes('job')) return Briefcase;
    return Globe2;
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return 'Open';
    const d = typeof deadline === 'string' ? deadline.split('T')[0] : deadline;
    return d;
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-4">
            {pageTitle}
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Discover and apply for top-tier opportunities curated specifically for your profile.
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-12 flex items-center">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-4 rounded-2xl border-0 ring-1 ring-inset ring-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-inset focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 text-base font-medium transition-all"
              placeholder="Search for jobs, internships, scholarships..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="ml-3 inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-sm">
            <Search className="h-5 w-5" />
            Search
          </button>
        </form>

        {loading ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-blue-200 border-dashed shadow-sm">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 mb-4">
              <Activity className="h-8 w-8 text-blue-500 animate-spin" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Loading Opportunities...</h3>
            <p className="text-slate-500 mt-1">Please wait while we fetch the best matches for you.</p>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
              <Search className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No opportunities found</h3>
            <p className="text-slate-500 mt-1">Try adjusting your search criteria or check back later.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {opportunities.map((item) => {
              const Icon = getIcon(item.category?.name);
              const isApplied = appliedIds.has(item.id);

              return (
                <div key={item.id} className={`bg-white rounded-2xl border ${isApplied ? 'border-emerald-200' : 'border-slate-200'} p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4 opacity-100 z-10 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDetailClick(item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-md shadow-sm transition-all cursor-pointer"
                    >
                      Show Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApply(item)}
                      disabled={isApplied}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold text-white px-3 py-1.5 rounded-md shadow-sm transition-all cursor-pointer ${isApplied ? 'bg-emerald-500 cursor-default opacity-80' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                      {isApplied ? (
                        <>Applied <CheckCircle2 className="h-3.5 w-3.5" /></>
                      ) : (
                        <>Apply Now <ExternalLink className="h-3 w-3" /></>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-6 items-start mt-4 sm:mt-0">
                    <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${isApplied ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                      <Icon className="h-8 w-8 stroke-[2]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900 mb-2 pr-24 leading-snug">
                        {item.title}
                      </h3>
                      {item.organization?.name && item.organization.name !== 'Unknown Organization' && (
                        <p className="text-sm font-semibold text-slate-500 mb-3">
                          {item.organization.name}
                        </p>
                      )}

                      {item.description && (
                        <p className="text-sm text-slate-600 mb-4 line-clamp-3 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-x-6 gap-y-3">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          <span className="font-medium">{item.country?.name || 'Worldwide'}</span>
                          {item.location_type && (
                            <span className="text-slate-400">({item.location_type})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Banknote className="h-4 w-4 text-emerald-500" />
                          <span className="font-medium">{item.category?.name || 'Opportunity'}</span>
                        </div>
                        {item.degree && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <GraduationCap className="h-4 w-4 text-indigo-500" />
                            <span className="font-medium">{item.degree}</span>
                          </div>
                        )}
                        {(item.funding || item.salary) && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <span className="font-medium">{item.funding || item.salary}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Calendar className="h-4 w-4 text-orange-500" />
                          <span className="font-medium">Deadline: {formatDeadline(item.deadline)}</span>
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
