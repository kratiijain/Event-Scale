
import React, { useState, useEffect } from 'react';
import { Event, EventStatus } from '../types';
import { Plus, Calendar, MapPin, Edit2, Share2, Activity, TrendingUp } from 'lucide-react';

interface EventListProps {
  events: Event[];
  loading: boolean;
  onViewDashboard: (event: Event) => void;
  onCreateRequest?: () => void;
}

export const EventList: React.FC<EventListProps> = ({ events, loading, onViewDashboard, onCreateRequest }) => {
  const [localEvents, setLocalEvents] = useState<Event[]>(events);

  // Sync props to local state when props change
  useEffect(() => {
    setLocalEvents(events);
  }, [events]);

  // Simulate real-time updates for "Live" events
  useEffect(() => {
    if (loading) return;

    const interval = setInterval(() => {
      setLocalEvents(currentEvents => 
        currentEvents.map(event => {
          // Only update LIVE events that aren't full
          if (event.status === EventStatus.LIVE && event.registrations < event.capacity) {
            // Random chance to simulate a new registration
            if (Math.random() > 0.5) {
              const newRegs = event.registrations + 1;
              const addedRevenue = Math.floor(Math.random() * 1000) + 500;
              
              return {
                ...event,
                registrations: newRegs,
                revenue: event.revenue + addedRevenue
              };
            }
          }
          return event;
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, [loading]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading events...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Events</h2>
          <p className="text-slate-500">Manage your events and monitor real-time activity.</p>
        </div>
        {onCreateRequest && (
          <button 
            onClick={onCreateRequest}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-primary-500/20 active:scale-95"
          >
            <Plus size={18} />
            Create Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {localEvents.map((event) => {
          const isLive = event.status === EventStatus.LIVE;
          const percentFull = event.capacity > 0 ? Math.round((event.registrations / event.capacity) * 100) : 0;

          return (
            <div key={event.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group animate-in zoom-in-95 duration-300">
              {/* Image Banner */}
              <div className="h-40 bg-slate-100 relative group-hover:opacity-95 transition-opacity cursor-pointer" onClick={() => onViewDashboard(event)}>
                  {event.imageUrl ? (
                      <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                      <Calendar size={32} />
                    </div>
                  )}
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80"></div>
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-sm shadow-sm border border-white/20
                          ${event.status === EventStatus.LIVE ? 'bg-emerald-500/90 text-white' : 
                            event.status === EventStatus.DRAFT ? 'bg-amber-400/90 text-white' : 'bg-slate-500/90 text-white'}
                      `}>
                          {event.status}
                      </span>
                  </div>

                  {/* Live Indicator */}
                  {isLive && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded-full animate-pulse shadow-sm">
                        <Activity size={12} />
                        LIVE
                    </div>
                  )}

                  <div className="absolute bottom-3 left-4 right-4">
                     <h3 className="font-bold text-lg text-white drop-shadow-md leading-tight">{event.title}</h3>
                  </div>
              </div>

              <div className="p-5">
                <div className="space-y-2 mb-5">
                  <div className="flex items-center text-slate-500 text-sm">
                    <Calendar size={16} className="mr-2 text-slate-400" />
                    {event.date}
                  </div>
                  <div className="flex items-center text-slate-500 text-sm">
                    <MapPin size={16} className="mr-2 text-slate-400" />
                    {event.location}
                  </div>
                </div>

                {/* Real-time Metrics Grid */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                     <p className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Registrations</p>
                     <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-slate-900">{event.registrations.toLocaleString()}</span>
                        {onCreateRequest && <span className="text-xs text-slate-400">/ {event.capacity}</span>}
                     </div>
                     <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                        <div 
                            className={`h-1.5 rounded-full transition-all duration-500 ${isLive ? 'bg-primary-500' : 'bg-slate-400'}`} 
                            style={{ width: `${percentFull}%` }}
                        ></div>
                     </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                     <p className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Revenue</p>
                     <span className="text-lg font-bold text-emerald-600 block">R {event.revenue.toLocaleString()}</span>
                     {isLive ? (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium mt-2">
                            <TrendingUp size={12} />
                            <span>Active Sales</span>
                        </div>
                     ) : (
                        <div className="text-[10px] text-slate-400 mt-2">Final Amount</div>
                     )}
                  </div>
                </div>

                <div className="flex gap-2">
                   <button 
                      onClick={() => onViewDashboard(event)}
                      className="flex-1 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                   >
                       {onCreateRequest ? 'View Dashboard' : 'Manage Registrations'}
                   </button>
                   
                   {/* Only show Edit/Share actions if user has creation rights (Organiser) */}
                   {onCreateRequest && (
                     <>
                       <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 border border-slate-200 hover:border-primary-200 rounded-lg transition-colors shadow-sm">
                           <Edit2 size={18} />
                       </button>
                       <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 border border-slate-200 hover:border-primary-200 rounded-lg transition-colors shadow-sm">
                           <Share2 size={18} />
                       </button>
                     </>
                   )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
