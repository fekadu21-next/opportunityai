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
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Trusted Source Management</h1>
          <p className="text-gray-600 mt-2">Manage organizations and domains for opportunity discovery</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingSource(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Add Trusted Source
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium ${activeTab === 'all' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
        >
          All Sources
        </button>
        <button
          onClick={() => setActiveTab('top')}
          className={`px-4 py-2 font-medium ${activeTab === 'top' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
        >
          Top Performers
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 font-medium ${activeTab === 'stats' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
        >
          Statistics
        </button>
      </div>

      {/* Statistics Tab */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Globe className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Sources</p>
                <p className="text-2xl font-bold">{stats.total_sources}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Active Sources</p>
                <p className="text-2xl font-bold">{stats.active_sources}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Opportunities Found</p>
                <p className="text-2xl font-bold">{stats.total_opportunities_found}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Shield className="text-yellow-600" size={24} />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Avg Trust Score</p>
                <p className="text-2xl font-bold">{Math.round(stats.average_trust_score)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Performers Tab */}
      {activeTab === 'top' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Top Performing Sources</h2>
            <p className="text-gray-600 text-sm mt-1">Sources with most successful opportunity discoveries</p>
          </div>
          <div className="divide-y">
            {topPerformers.map((source, index) => (
              <div key={source.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{source.name}</p>
                    <p className="text-sm text-gray-600">{source.domain}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Opportunities</p>
                    <p className="font-semibold">{source.opportunities_found}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getTrustScoreBackground(source.trust_score)} ${getTrustScoreColor(source.trust_score)}`}>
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
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Domain</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trust Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opportunities</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sources.map((source) => (
                  <tr key={source.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium">{source.name}</div>
                      {source.country && <div className="text-sm text-gray-500">{source.country}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">{source.domain}</div>
                      {source.url_pattern && <div className="text-xs text-gray-500">{source.url_pattern}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {sourceTypes.find(t => t.value === source.source_type)?.label || source.source_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`font-semibold ${getTrustScoreColor(source.trust_score)}`}>
                        {source.trust_score}/100
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{source.opportunities_found}</div>
                    </td>
                    <td className="px-6 py-4">
                      {source.is_active ? (
                        <span className="flex items-center gap-1 text-green-600">
                          <CheckCircle size={16} />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600">
                          <XCircle size={16} />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(source)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => adjustTrustScore(source.id, 5)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded"
                          title="Increase Trust Score"
                        >
                          <TrendingUp size={18} />
                        </button>
                        {source.is_active ? (
                          <button
                            onClick={() => handleDeactivate(source.id)}
                            className="p-2 text-yellow-600 hover:bg-yellow-50 rounded"
                            title="Deactivate"
                          >
                            <XCircle size={18} />
                          </button>
                        ) : (
                          <button
                            onClick={() => adjustTrustScore(source.id, -5)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            title="Decrease Trust Score"
                          >
                            <TrendingUp size={18} className="rotate-180" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(source.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">
                {editingSource ? 'Edit Trusted Source' : 'Add Trusted Source'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., United Nations"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Domain *</label>
                  <input
                    type="text"
                    required
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., un.org"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Source Type *</label>
                  <select
                    required
                    value={formData.source_type}
                    onChange={(e) => setFormData({ ...formData, source_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {sourceTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Ethiopia"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL Pattern</label>
                  <input
                    type="text"
                    value={formData.url_pattern}
                    onChange={(e) => setFormData({ ...formData, url_pattern: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., scholarships careers jobs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                    placeholder="Brief description of the organization"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trust Score</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.trust_score}
                    onChange={(e) => setFormData({ ...formData, trust_score: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                    Active
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingSource(null);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingSource ? 'Update' : 'Add'} Trusted Source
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