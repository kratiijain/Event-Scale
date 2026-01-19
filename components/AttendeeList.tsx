
import React from 'react';
import { Attendee } from '../types';
import { Search, Filter, Download, CheckCircle, LogOut } from 'lucide-react';

interface AttendeeListProps {
  attendees: Attendee[];
  loading: boolean;
}

export const AttendeeList: React.FC<AttendeeListProps> = ({ attendees, loading }) => {
  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Global Attendee Database</h2>
          <p className="text-slate-500">View and manage attendees across all your events.</p>
        </div>
        <button className="flex items-center gap-2 text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium transition-colors">
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
                type="text" 
                placeholder="Search by name, email or ticket ID..." 
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                <Filter size={16} />
                Status
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                Ticket Type
            </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                      <th className="px-6 py-4 font-medium">Name</th>
                      <th className="px-6 py-4 font-medium">Email</th>
                      <th className="px-6 py-4 font-medium">Ticket Type</th>
                      <th className="px-6 py-4 font-medium">Reg Date</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium">Check-in</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                  {attendees.map(attendee => (
                      <tr key={attendee.id} className="hover:bg-slate-50/50">
                          <td className="px-6 py-4 font-medium text-slate-900">{attendee.name}</td>
                          <td className="px-6 py-4 text-slate-500">{attendee.email}</td>
                          <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                  {attendee.ticketType}
                              </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500">{new Date(attendee.registrationDate).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                                {attendee.status === 'REGISTERED' && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                                        Registered
                                    </span>
                                )}
                                {attendee.status === 'CHECKED-IN' && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 gap-1">
                                        <CheckCircle size={12} /> Checked In
                                    </span>
                                )}
                                {attendee.status === 'CHECKED-OUT' && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 gap-1">
                                        <LogOut size={12} /> Checked Out
                                    </span>
                                )}
                          </td>
                          <td className="px-6 py-4">
                              {attendee.checkedIn ? (
                                  <span className="text-emerald-600 font-medium text-xs">Yes</span>
                              ) : (
                                  <span className="text-slate-400 text-xs">No</span>
                              )}
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  );
};
