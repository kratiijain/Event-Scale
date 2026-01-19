
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  Search, Filter, Mail, Phone, MapPin, User, ChevronRight, 
  X, Calendar, ClipboardList, MoreHorizontal, ArrowUpDown
} from 'lucide-react';

interface RegistrantListProps {
  users: UserProfile[];
  loading: boolean;
}

export const RegistrantList: React.FC<RegistrantListProps> = ({ users, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateAge = (dob: string) => {
    const birthday = new Date(dob);
    const ageDifMs = Date.now() - birthday.getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Registrant Database</h2>
          <p className="text-slate-500 text-sm">Centralized directory of all users with platform profiles.</p>
        </div>
        <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2">
                <Calendar size={16} />
                Export Selected
            </button>
        </div>
      </div>

      <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
                type="text" 
                placeholder="Search by name, email or city..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                <Filter size={14} />
                All Provinces
            </button>
            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                <ArrowUpDown size={14} />
                Recently Joined
            </button>
        </div>
      </div>

      {/* Compact Table View */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-50/80 text-slate-500 border-b border-slate-200 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-6 py-3 font-bold">Registrant</th>
                <th className="px-6 py-3 font-bold">Contact Info</th>
                <th className="px-6 py-3 font-bold">Location</th>
                <th className="px-6 py-3 font-bold">Joined</th>
                <th className="px-6 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <tr 
                    key={user.id} 
                    onClick={() => setSelectedUser(user)}
                    className="group hover:bg-primary-50/30 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 leading-tight">{user.firstName} {user.lastName}</div>
                          <div className="text-[11px] text-slate-400">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail size={12} className="text-slate-400" />
                          <span className="text-xs truncate max-w-[180px]">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Phone size={12} className="text-slate-400" />
                          <span className="text-[11px]">{user.mobile}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex flex-col gap-0.5">
                        <div className="text-slate-700 font-medium">{user.city}</div>
                        <div className="text-[11px] text-slate-400">{user.province}</div>
                      </div>
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap">
                      <div className="text-slate-500 text-xs">{user.createdAt}</div>
                    </td>
                    <td className="px-6 py-3 text-right">
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-colors">
                                <Mail size={14} />
                            </button>
                            <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
                                <MoreHorizontal size={14} />
                            </button>
                        </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    No registrants found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Showing {filteredUsers.length} of {users.length} profiles</span>
            <div className="flex gap-2">
                <button className="px-3 py-1 text-xs border border-slate-200 rounded bg-white text-slate-400 cursor-not-allowed">Previous</button>
                <button className="px-3 py-1 text-xs border border-slate-200 rounded bg-white text-slate-600 hover:bg-slate-50">Next</button>
            </div>
        </div>
      </div>

      {/* User Detail Side Panel */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold">
                        {selectedUser.firstName[0]}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900">User Profile</h3>
                        <p className="text-xs text-slate-500">System ID: {selectedUser.id}</p>
                    </div>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* Core Profile */}
                <section>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <User size={12} /> Basic Information
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Full Name</p>
                            <p className="text-sm font-medium text-slate-900">{selectedUser.firstName} {selectedUser.lastName}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Date of Birth</p>
                            <p className="text-sm font-medium text-slate-900">
                                {selectedUser.dob} <span className="text-xs text-slate-400 ml-1">({calculateAge(selectedUser.dob)} yrs)</span>
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Email Address</p>
                            <p className="text-sm font-medium text-slate-900">{selectedUser.email}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Mobile</p>
                            <p className="text-sm font-medium text-slate-900">{selectedUser.mobile}</p>
                        </div>
                    </div>
                </section>

                <section>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <MapPin size={12} /> Location
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Province</p>
                            <p className="text-sm font-medium text-slate-900">{selectedUser.province}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">City / Town</p>
                            <p className="text-sm font-medium text-slate-900">{selectedUser.city}</p>
                        </div>
                    </div>
                </section>

                {/* Additional Information (Event Custom Fields) */}
                <section>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <ClipboardList size={12} /> Additional Info (Event Specific)
                    </h4>
                    {selectedUser.additionalInfo.length > 0 ? (
                        <div className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden">
                            <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-100 text-slate-500 uppercase tracking-tight">
                                    <tr>
                                        <th className="px-4 py-2 font-bold">Field</th>
                                        <th className="px-4 py-2 font-bold">Value</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {selectedUser.additionalInfo.map((info, idx) => (
                                        <tr key={idx}>
                                            <td className="px-4 py-3 text-slate-500 font-medium">{info.label}</td>
                                            <td className="px-4 py-3 text-slate-900 font-bold">{info.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-lg border border-dashed border-slate-200 text-center">
                            No additional event information captured yet.
                        </div>
                    )}
                </section>

                <section>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Calendar size={12} /> Activity History
                    </h4>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="text-sm">
                                <p className="font-semibold text-slate-900">Tech Summit 2024</p>
                                <p className="text-[10px] text-slate-400">Oct 12, 2024</p>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">Confirmed</span>
                        </div>
                    </div>
                </section>
            </div>

            <div className="p-6 border-t border-slate-100 flex gap-3 bg-slate-50">
                <button className="flex-1 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-all shadow-md active:scale-95">
                    Edit Profile
                </button>
                <button className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all active:scale-95">
                    Reset Password
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
