import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, ExternalLink, GraduationCap, Briefcase, Globe2, Banknote, Calendar, Activity, ArrowLeft } from 'lucide-react';
import api from '../lib/axios';

const DetailBlock = ({ title, children }) => {
  if (!children) return null;
  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-slate-900 mb-3">{title}</h3>
      <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">{children}</div>
    </div>
  );
};

export const OpportunityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await api.get(`/opportunities/${id}`);
        setOpportunity(response.data);
      } catch (error) {
        console.error('Failed to fetch opportunity detail', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const resolveApplyUrl = (opp) => opp?.apply_url || opp?.official_url || opp?.source_url;

  const handleApply = async () => {
    const publicUrl = resolveApplyUrl(opportunity);

    try {
      const res = await api.post(`/opportunities/${id}/apply`);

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
    return typeof deadline === 'string' ? deadline.split('T')[0] : deadline;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 flex justify-center items-center">
        <Activity className="h-10 w-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Opportunity not found</h2>
        <button type="button" onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  const Icon = getIcon(opportunity.category?.name);
  const tags = Array.isArray(opportunity.tags) ? opportunity.tags : [];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">

        <div className="p-8 sm:p-10 border-b border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to opportunities
          </button>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
              <Icon className="h-10 w-10 stroke-[2]" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-extrabold text-slate-900 mb-2 leading-tight">
                {opportunity.title}
              </h1>
              {opportunity.organization?.name && opportunity.organization.name !== 'Unknown Organization' && (
                <p className="text-lg font-semibold text-slate-600 mb-4">
                  {opportunity.organization.name}
                </p>
              )}

              <div className="flex flex-wrap gap-x-6 gap-y-3">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-5 w-5 text-slate-400" />
                  <span className="font-medium">{opportunity.country?.name || 'Worldwide'}</span>
                  {opportunity.location_type && (
                    <span className="text-slate-400 capitalize">({opportunity.location_type})</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Banknote className="h-5 w-5 text-emerald-500" />
                  <span className="font-medium">{opportunity.category?.name || 'Opportunity'}</span>
                </div>
                {opportunity.degree && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <GraduationCap className="h-5 w-5 text-indigo-500" />
                    <span className="font-medium">{opportunity.degree}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="h-5 w-5 text-orange-500" />
                  <span className="font-medium">Deadline: {formatDeadline(opportunity.deadline)}</span>
                </div>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {tags.map((tag) => (
                    <span key={tag} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <DetailBlock title="About this opportunity" children={opportunity.description} />
          <DetailBlock title="Requirements" children={opportunity.requirements} />
          <DetailBlock title="Eligibility" children={opportunity.eligibility} />
          <DetailBlock title="Benefits & funding" children={opportunity.benefits || opportunity.funding} />
          <DetailBlock title="Salary" children={opportunity.salary} />
          <DetailBlock title="Study field" children={opportunity.study_field} />

          {resolveApplyUrl(opportunity) && (
            <p className="text-sm text-slate-500 mb-8">
              Official apply page:{' '}
              <a
                href={resolveApplyUrl(opportunity)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all"
              >
                {resolveApplyUrl(opportunity)}
              </a>
            </p>
          )}

          <div className="mt-4 pt-8 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm"
            >
              Apply Now <ExternalLink className="h-5 w-5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
