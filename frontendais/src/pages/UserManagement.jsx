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

      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
        {/* Search & Filter Header Toolbar */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-white/80 backdrop-blur-2xl border border-white/60 p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <h2 className="text-xl font-black tracking-tight text-slate-900">Student Directory</h2>
            <p className="text-sm font-medium text-slate-500 mt-1">Browse student profiles, universities, and technical skill sets.</p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {/* Status Segment Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 text-sm border border-slate-200/80 rounded-xl bg-white/60 backdrop-blur-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-all cursor-pointer shadow-sm"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETE">Profile Complete</option>
              <option value="INCOMPLETE">Incomplete</option>
            </select>

            {/* Search Field */}
            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student, email, university..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200/80 rounded-xl bg-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-all shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Users Data Grid/Table */}
        <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative">
          <div className="overflow-x-auto relative z-10">
            <table className="min-w-full divide-y divide-slate-100/50">
              <thead className="bg-slate-50/40">
                <tr>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Student Name</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Email Address</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">University</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 bg-transparent">
                {filteredUsers.map((u) => {
                  const isComplete = u.profile && u.profile.university && u.profile.degree;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors group">
                      <td className="px-8 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-black flex items-center justify-center text-sm shadow-md shadow-emerald-500/20">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-bold text-slate-800">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-slate-500">
                        {u.email}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-slate-600">
                        {u.profile?.university || <span className="text-slate-300 italic">Not specified</span>}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        {isComplete ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-sm shadow-emerald-500/10">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Complete
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/60 shadow-sm shadow-amber-500/10">
                            <Clock className="h-4 w-4 text-amber-500" /> Incomplete
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-emerald-700 hover:text-white bg-emerald-50 hover:bg-gradient-to-r hover:from-emerald-500 hover:to-teal-500 border border-emerald-200/50 hover:border-transparent transition-all shadow-sm hover:shadow-lg hover:shadow-emerald-500/20 cursor-pointer"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white/95 backdrop-blur-3xl rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-white/60 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

              {/* Modal Header */}
              <div className="relative z-10 p-8 border-b border-slate-100/50 bg-slate-50/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-black flex items-center justify-center text-xl shadow-lg shadow-emerald-500/30">
                    {selectedUser.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{selectedUser.name}</h3>
                    <p className="text-sm font-medium text-slate-500 mt-0.5">{selectedUser.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="h-10 w-10 rounded-full bg-slate-100/80 border border-slate-200/50 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto space-y-8 relative z-10">

                {/* Profile Overview Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="p-5 rounded-[1.5rem] bg-white/60 backdrop-blur-sm border border-slate-200/60 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                    <Globe className="h-5 w-5 text-emerald-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Country</p>
                      <p className="text-sm font-black text-slate-800 mt-1">
                        {selectedUser.profile?.country?.name || 'Not configured'}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[1.5rem] bg-white/60 backdrop-blur-sm border border-slate-200/60 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                    <GraduationCap className="h-5 w-5 text-emerald-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">University</p>
                      <p className="text-sm font-black text-slate-800 mt-1">
                        {selectedUser.profile?.university || 'Not configured'}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[1.5rem] bg-white/60 backdrop-blur-sm border border-slate-200/60 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                    <Book className="h-5 w-5 text-emerald-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Degree Program</p>
                      <p className="text-sm font-black text-slate-800 mt-1">
                        {selectedUser.profile?.degree || 'Not configured'}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[1.5rem] bg-white/60 backdrop-blur-sm border border-slate-200/60 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                    <User className="h-5 w-5 text-emerald-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Account Status</p>
                      <div className="mt-1">
                        {selectedUser.profile?.university ? (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                            Active Profile
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 shadow-sm">
                            Pending Information
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Section */}
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 mb-4">
                    Registered Competencies
                  </h4>
                  {selectedUser.userSkills && selectedUser.userSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2.5">
                      {selectedUser.userSkills.map((us) => (
                        <span
                          key={us.id}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50/80 text-emerald-800 text-xs font-bold border border-emerald-200/60 shadow-sm"
                        >
                          {us.skill?.name || 'Unknown Skill'}
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          <span className="text-slate-500 font-semibold">{us.proficiency_level}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-[1.5rem] bg-slate-50/50">
                      <p className="text-sm text-slate-500 font-semibold">No skills mapped to this profile yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-slate-100/50 bg-slate-50/30 flex justify-end relative z-10">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedUser(null)}
                  className="rounded-xl font-bold px-8 py-2.5"
                >
                  Close View
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};