
import React, { useState } from 'react';
import { Event } from '../types';
import { EventList } from './EventList';
import { EventDashboard } from './EventDashboard';
import { QrCode, LogOut } from 'lucide-react';

interface AgentDashboardProps {
  events: Event[];
  loading: boolean;
  onLogout: () => void;
  onUpdateEvent: (event: Event) => void;
  allAttendees: any[]; // Using any to avoid type drilling, but strictly Attendee[]
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({ events, loading, onLogout, onUpdateEvent, allAttendees }) => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  if (selectedEvent) {
      return (
          <EventDashboard 
              event={selectedEvent}
              allAttendees={allAttendees}
              onBack={() => setSelectedEvent(null)}
              onUpdateEvent={(updated) => {
                  onUpdateEvent(updated);
                  setSelectedEvent(updated);
              }}
              viewMode="agent"
          />
      );
  }

  return (
    <div className="min-h-screen bg-slate-50">
        {/* Agent Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg text-emerald-400">
                    <QrCode size={24} />
                </div>
                <div>
                    <h1 className="font-bold text-lg leading-none">Agent Portal</h1>
                    <span className="text-xs text-slate-400">Registration & Check-in</span>
                </div>
            </div>
            <button onClick={onLogout} className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                <LogOut size={16} /> Logout
            </button>
        </div>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Assigned Events</h2>
                <p className="text-slate-500 text-sm mb-6">Select an event to manage registrations and scan tickets.</p>
                
                <EventList 
                    events={events} 
                    loading={loading} 
                    onViewDashboard={setSelectedEvent} 
                    // onCreateRequest removed to hide creation UI for agents
                />
            </div>
        </div>
    </div>
  );
};
