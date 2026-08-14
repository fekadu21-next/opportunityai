import React, { useState } from 'react';
import { Search, ArrowUpRight, GraduationCap, X, CheckCircle2, Clock, Globe, Book, Mail, User } from 'lucide-react';
import { Button } from '../components/Button';

export const UserManagement = ({ users }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Search Filter Implementation
  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    const matchesQuery =
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.profile?.university?.toLowerCase().includes(term);

    const isProfileComplete = u.profile && u.profile.university && u.profile.degree;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'COMPLETE' && isProfileComplete) ||
      (statusFilter === 'INCOMPLETE' && !isProfileComplete);

    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-300">

      {/* Search & Filter Header Toolbar */}
      <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Student Directory</h2>
          <p className="text-xs text-slate-500">Browse student profiles, universities, and technical skill sets.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status Segment Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETE">Profile Complete</option>
            <option value="INCOMPLETE">Incomplete</option>
          </select>

          {/* Search Field */}
          <div className="relative flex-1 sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student, email, university..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Users Data Grid/Table */}
      <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">University</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredUsers.map((u) => {
                const isComplete = u.profile && u.profile.university && u.profile.degree;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs border border-slate-200/60">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">
                      {u.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-600">
                      {u.profile?.university || <span className="text-slate-300 italic">Not specified</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Complete
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
                          <Clock className="h-3.5 w-3.5 text-amber-500" /> Incomplete
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => setSelectedUser(u)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                      >
                        View Profile <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-400 font-medium">
                    No students match your query parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Profile Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 overflow-hidden">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center text-lg shadow-md shadow-blue-500/20">
                  {selectedUser.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedUser.name}</h3>
                  <p className="text-xs text-slate-500">{selectedUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">

              {/* Profile Overview Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <Globe className="h-4 w-4 text-slate-400 mt-1 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Country</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {selectedUser.profile?.country?.name || 'Not configured'}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <GraduationCap className="h-4 w-4 text-slate-400 mt-1 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">University</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {selectedUser.profile?.university || 'Not configured'}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <Book className="h-4 w-4 text-slate-400 mt-1 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Degree Program</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {selectedUser.profile?.degree || 'Not configured'}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <User className="h-4 w-4 text-slate-400 mt-1 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">Account Status</p>
                    <div className="mt-1">
                      {selectedUser.profile?.university ? (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                          Active Profile
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100">
                          Pending Information
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills Section */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Registered Competencies
                </h4>
                {selectedUser.userSkills && selectedUser.userSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.userSkills.map((us) => (
                      <span
                        key={us.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100"
                      >
                        {us.skill?.name || 'Unknown Skill'}
                        <span className="h-1 w-1 rounded-full bg-blue-400" />
                        <span className="text-slate-500 font-normal">{us.proficiency_level}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <p className="text-xs text-slate-400 font-medium">No skills mapped to this profile yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl font-semibold text-xs"
              >
                Close View
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};