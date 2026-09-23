import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, CheckCircle, XCircle, Shield, TrendingUp, Globe } from 'lucide-react';

const TrustedSourceManagement = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [stats, setStats] = useState(null);
  const [topPerformers, setTopPerformers] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'top', 'stats'

  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    url_pattern: '',
    source_type: 'university',
    description: '',
    country: '',
    trust_score: 80,
    is_active: true,
  });

  const sourceTypes = [
    { value: 'university', label: 'University' },
    { value: 'international_org', label: 'International Organization' },
    { value: 'government', label: 'Government' },
    { value: 'ngo', label: 'NGO' },
    { value: 'company', label: 'Company' },
    { value: 'scholarship_org', label: 'Scholarship Organization' },
  ];

  useEffect(() => {
    fetchSources();
    fetchStats();
    fetchTopPerformers();
  }, []);

  const fetchSources = async () => {
    try {
      const response = await axios.get('/api/admin/trusted-sources');
      setSources(response.data.data.data);
    } catch (error) {
      console.error('Error fetching trusted sources:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/trusted-sources/statistics');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchTopPerformers = async () => {
    try {
      const response = await axios.get('/api/admin/trusted-sources/top-performers?limit=10');
      setTopPerformers(response.data.data);
    } catch (error) {
      console.error('Error fetching top performers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSource) {
        await axios.put(`/api/admin/trusted-sources/${editingSource.id}`, formData);
      } else {
        await axios.post('/api/admin/trusted-sources', formData);
      }
      setShowModal(false);
      setEditingSource(null);
      resetForm();
      fetchSources();
      fetchStats();
      fetchTopPerformers();
    } catch (error) {
      console.error('Error saving trusted source:', error);
      alert('Error saving trusted source. Please try again.');
    }
  };

  const handleEdit = (source) => {
    setEditingSource(source);
    setFormData({
      name: source.name,
      domain: source.domain,
      url_pattern: source.url_pattern || '',
      source_type: source.source_type,
      description: source.description || '',
      country: source.country || '',
      trust_score: source.trust_score,
      is_active: source.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trusted source?')) {
      try {
        await axios.delete(`/api/admin/trusted-sources/${id}`);
        fetchSources();
        fetchStats();
        fetchTopPerformers();
      } catch (error) {
        console.error('Error deleting trusted source:', error);
        alert('Error deleting trusted source. Please try again.');
      }
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await axios.post(`/api/admin/trusted-sources/${id}/deactivate`);
      fetchSources();
      fetchStats();
      fetchTopPerformers();
    } catch (error) {
      console.error('Error deactivating trusted source:', error);
      alert('Error deactivating trusted source. Please try again.');
    }
  };

  const adjustTrustScore = async (id, adjustment) => {
    try {
      await axios.post(`/api/admin/trusted-sources/${id}/adjust-trust-score`, { adjustment });
      fetchSources();
      fetchStats();
      fetchTopPerformers();
    } catch (error) {
      console.error('Error adjusting trust score:', error);
      alert('Error adjusting trust score. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      domain: '',
      url_pattern: '',
      source_type: 'university',
      description: '',
      country: '',
      trust_score: 80,
      is_active: true,
    });
  };

  const getTrustScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrustScoreBackground = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
      
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-white/80 backdrop-blur-2xl border border-white/60 p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-400/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
            <Shield className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900">Trusted Sources</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Manage organizations and domains for automated discovery.</p>
          </div>
        </div>
        
        <button
          onClick={() => {
            resetForm();
            setEditingSource(null);
            setShowModal(true);
          }}
          className="relative z-10 flex items-center justify-center gap-2 h-11 px-6 font-bold text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white rounded-xl shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus size={18} className="stroke-[2.5]" />
          Add Source
        </button>
      </div>

      {/* Tabs - Segmented Control */}
      <div className="flex gap-2 p-1.5 bg-slate-100/50 backdrop-blur-md rounded-2xl border border-slate-200/50 w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'all' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'}`}
        >
          All Sources
        </button>
        <button
          onClick={() => setActiveTab('top')}
          className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'top' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'}`}
        >
          Top Performers
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'stats' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'}`}
        >
          Statistics
        </button>
      </div>

      {/* Statistics Tab */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/50">
                <Globe size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Sources</p>
                <p className="text-2xl font-black text-slate-800">{stats.total_sources}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/50">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Sources</p>
                <p className="text-2xl font-black text-slate-800">{stats.active_sources}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-fuchsia-50 text-fuchsia-600 flex items-center justify-center border border-fuchsia-100/50">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Found</p>
                <p className="text-2xl font-black text-slate-800">{stats.total_opportunities_found}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/50">
                <Shield size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Avg Trust</p>
                <p className="text-2xl font-black text-slate-800">{Math.round(stats.average_trust_score)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Performers Tab */}
      {activeTab === 'top' && (
        <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100/50 bg-slate-50/30">
            <h2 className="text-lg font-black tracking-tight text-slate-900">Top Performing Sources</h2>
            <p className="text-sm font-medium text-slate-500 mt-1">Sources with most successful opportunity discoveries</p>
          </div>
          <div className="divide-y divide-slate-100/50">
            {topPerformers.map((source, index) => (
              <div key={source.id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-100 to-fuchsia-100 rounded-xl flex items-center justify-center font-black text-violet-700 border border-violet-200/50 shadow-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{source.name}</p>
                    <p className="text-sm font-medium text-slate-500">{source.domain}</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Yield</p>
                    <p className="font-black text-slate-800">{source.opportunities_found}</p>
                  </div>
                  <div className={`px-4 py-1.5 rounded-xl text-xs font-bold border shadow-sm flex items-center gap-1.5 ${getTrustScoreBackground(source.trust_score).replace('bg-', 'bg-opacity-20 border-')} ${getTrustScoreColor(source.trust_score)}`}>
                    <Shield className="w-3.5 h-3.5" />
                    {source.trust_score}/100
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Sources Tab */}
      {activeTab === 'all' && (
        <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative">
          <div className="overflow-x-auto relative z-10">
            <table className="min-w-full divide-y divide-slate-100/50">
              <thead className="bg-slate-50/40">
                <tr>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Source</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Domain</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Type</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Trust Score</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Yield</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 bg-transparent">
                {sources.map((source) => (
                  <tr key={source.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="font-bold text-slate-900 text-sm">{source.name}</div>
                      {source.country && <div className="text-xs font-medium text-slate-500 mt-0.5">{source.country}</div>}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-700">{source.domain}</div>
                      {source.url_pattern && <div className="text-xs font-medium text-slate-400 mt-0.5 max-w-[12rem] truncate" title={source.url_pattern}>{source.url_pattern}</div>}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <span className="px-3 py-1 text-xs font-bold rounded-lg bg-violet-50 text-violet-700 border border-violet-100/50">
                        {sourceTypes.find(t => t.value === source.source_type)?.label || source.source_type}
                      </span>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className={`font-black text-sm ${getTrustScoreColor(source.trust_score)}`}>
                        {source.trust_score}/100
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="font-bold text-slate-800 text-sm">{source.opportunities_found}</div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      {source.is_active ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-sm">
                          <CheckCircle size={14} className="text-emerald-500" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/60 shadow-sm">
                          <XCircle size={14} className="text-rose-500" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-right text-sm">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(source)}
                          className="p-2.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-all hover:shadow-sm"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => adjustTrustScore(source.id, 5)}
                          className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all hover:shadow-sm"
                          title="Increase Trust Score"
                        >
                          <TrendingUp size={16} />
                        </button>
                        {source.is_active ? (
                          <button
                            onClick={() => handleDeactivate(source.id)}
                            className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all hover:shadow-sm"
                            title="Deactivate"
                          >
                            <XCircle size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => adjustTrustScore(source.id, -5)}
                            className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all hover:shadow-sm"
                            title="Decrease Trust Score"
                          >
                            <TrendingUp size={16} className="rotate-180" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(source.id)}
                          className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all hover:shadow-sm"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sources.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-8 py-12 text-center text-sm font-semibold text-slate-400">
                      No trusted sources configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-3xl rounded-[2rem] shadow-2xl border border-white/60 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100/50 bg-slate-50/30 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900">
                  {editingSource ? 'Edit Trusted Source' : 'Add Trusted Source'}
                </h2>
                <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Configuration Panel</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingSource(null);
                  resetForm();
                }}
                className="h-10 w-10 rounded-full bg-slate-100/80 border border-slate-200/50 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <XCircle size={20} className="stroke-[2.5]" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all"
                    placeholder="e.g., United Nations"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Domain *</label>
                  <input
                    type="text"
                    required
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all"
                    placeholder="e.g., un.org"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Source Type *</label>
                  <select
                    required
                    value={formData.source_type}
                    onChange={(e) => setFormData({ ...formData, source_type: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all cursor-pointer"
                  >
                    {sourceTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all"
                    placeholder="e.g., Global"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">URL Pattern</label>
                  <input
                    type="text"
                    value={formData.url_pattern}
                    onChange={(e) => setFormData({ ...formData, url_pattern: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all"
                    placeholder="e.g., scholarships"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 text-sm font-semibold border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all resize-none"
                    rows="3"
                    placeholder="Brief description of the organization"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Trust Score (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.trust_score}
                    onChange={(e) => setFormData({ ...formData, trust_score: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 text-sm font-black text-slate-900 border border-slate-200/80 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600 transition-all"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex items-center pt-8">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="peer sr-only"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                    </div>
                    <span className="text-sm font-bold text-slate-700">Source is Active</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-8 border-t border-slate-100/50 mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingSource(null);
                    resetForm();
                  }}
                  className="px-6 py-2.5 font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 font-bold text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white rounded-xl shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.02]"
                >
                  {editingSource ? 'Save Changes' : 'Create Source'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrustedSourceManagement;