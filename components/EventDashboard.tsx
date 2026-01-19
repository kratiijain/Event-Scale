
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Users, FileText, Settings, BarChart3, 
  Share2, Calendar, MapPin, Ticket, Mail, MessageSquare,
  ShoppingBag, Eye, PieChart, Tag
} from 'lucide-react';
import { Event, Attendee } from '../types';
import { OverviewTab } from './event-dashboard/OverviewTab';
import { AttendeesTab } from './event-dashboard/AttendeesTab';
import { RegistrationFormEditor } from './event-dashboard/RegistrationFormEditor';
import { PostRegSurveyEditor } from './event-dashboard/PostRegSurveyEditor';
import { SurveyResultsTab } from './event-dashboard/SurveyResultsTab';
import { TicketsTab } from './event-dashboard/TicketsTab';
import { VouchersTab } from './event-dashboard/VouchersTab';
import { SalesTab } from './event-dashboard/SalesTab';
import { SettingsTab } from './event-dashboard/SettingsTab';
import { FormPreviewTab } from './event-dashboard/FormPreviewTab';
import { CommunicationsTab } from './event-dashboard/CommunicationsTab';

interface EventDashboardProps {
  event: Event;
  allAttendees: Attendee[];
  events?: Event[];
  onBack: () => void;
  onUpdateEvent: (event: Event) => void;
  viewMode?: 'organiser' | 'agent';
}

export const EventDashboard: React.FC<EventDashboardProps> = ({ 
  event, allAttendees, onBack, onUpdateEvent, viewMode = 'organiser' 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'attendees' | 'tickets' | 'sales' | 'communications' | 'form' | 'form-preview' | 'survey' | 'results' | 'settings' | 'vouchers'>('overview');
  
  // Maintain a draft state of the event to allow live preview/switching without persisting to DB
  const [draftEvent, setDraftEvent] = useState<Event>(event);

  // Sync draft if the parent event updates (e.g. external save)
  useEffect(() => {
    setDraftEvent(event);
  }, [event]);

  const handleDraftUpdate = (updates: Partial<Event>) => {
    setDraftEvent(prev => ({ ...prev, ...updates }));
  };

  // When saving for real, we pass the draft state to the parent updater
  const handlePersistEvent = (eventToSave: Event) => {
    onUpdateEvent(eventToSave);
    // Draft will stay in sync via useEffect, or we can update it immediately if needed
    // But usually onUpdateEvent might trigger a re-fetch or prop update
  };
  
  const eventAttendees = allAttendees.filter(a => a.eventId === event.id);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab event={draftEvent} attendees={eventAttendees} />;
      case 'attendees':
        return <AttendeesTab attendees={eventAttendees} event={draftEvent} viewMode={viewMode} />;
      case 'tickets':
        return viewMode === 'organiser' ? <TicketsTab event={draftEvent} onUpdateEvent={handlePersistEvent} /> : null;
      case 'vouchers':
        return viewMode === 'organiser' ? <VouchersTab event={draftEvent} onUpdateEvent={handlePersistEvent} /> : null;
      case 'sales':
        return viewMode === 'organiser' ? <SalesTab event={draftEvent} onUpdateEvent={handlePersistEvent} /> : null;
      case 'communications':
        return viewMode === 'organiser' ? <CommunicationsTab event={draftEvent} onUpdateEvent={handlePersistEvent} /> : null;
      case 'form':
        return viewMode === 'organiser' ? (
            <RegistrationFormEditor 
                event={draftEvent} 
                onUpdateEvent={handlePersistEvent} 
                onDraftUpdate={handleDraftUpdate}
            />
        ) : null;
      case 'form-preview':
        // Pass the draft config so preview works immediately without saving
        return viewMode === 'organiser' ? <FormPreviewTab event={draftEvent} formConfig={draftEvent.formConfig || []} /> : null;
      case 'survey':
        return viewMode === 'organiser' ? (
            <PostRegSurveyEditor 
                event={draftEvent} 
                onUpdateEvent={handlePersistEvent} 
                onDraftUpdate={handleDraftUpdate}
            />
        ) : null;
      case 'results':
        return viewMode === 'organiser' ? <SurveyResultsTab surveyConfig={draftEvent.surveyConfig || []} attendeeCount={draftEvent.registrations} /> : null;
      case 'settings':
        return viewMode === 'organiser' ? <SettingsTab event={draftEvent} onUpdateEvent={handlePersistEvent} /> : null;
      default:
        return <OverviewTab event={draftEvent} attendees={eventAttendees} />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200 shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{draftEvent.title}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-500">
               <span className="flex items-center gap-1"><Calendar size={14} /> {draftEvent.date}</span>
               <span className="flex items-center gap-1"><MapPin size={14} /> {draftEvent.location}</span>
            </div>
          </div>
        </div>
        
        {viewMode === 'organiser' && (
            <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
                    <Share2 size={16} /> Share
                </button>
            </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6 overflow-x-auto pb-0.5 custom-scrollbar">
          <button onClick={() => setActiveTab('overview')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'overview' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
             <div className="flex items-center gap-2"><BarChart3 size={18} /> Overview</div>
          </button>
          <button onClick={() => setActiveTab('attendees')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'attendees' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
             <div className="flex items-center gap-2"><Users size={18} /> Registrations <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs">{eventAttendees.length}</span></div>
          </button>
          
          {viewMode === 'organiser' && (
              <>
                <button onClick={() => setActiveTab('tickets')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'tickets' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Ticket size={18} /> Tickets</div>
                </button>
                <button onClick={() => setActiveTab('vouchers')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'vouchers' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Tag size={18} /> Vouchers</div>
                </button>
                <button onClick={() => setActiveTab('sales')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'sales' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><ShoppingBag size={18} /> Sales Items</div>
                </button>
                <button onClick={() => setActiveTab('communications')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'communications' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Mail size={18} /> Communications</div>
                </button>
                <button onClick={() => setActiveTab('form')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'form' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><FileText size={18} /> Form Builder</div>
                </button>
                <button onClick={() => setActiveTab('form-preview')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'form-preview' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Eye size={18} /> Form Preview</div>
                </button>
                <button onClick={() => setActiveTab('survey')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'survey' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><MessageSquare size={18} /> Post-Reg Survey</div>
                </button>
                <button onClick={() => setActiveTab('results')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'results' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><PieChart size={18} /> Survey Results</div>
                </button>
                <button onClick={() => setActiveTab('settings')} className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'settings' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Settings size={18} /> Settings</div>
                </button>
              </>
          )}
        </nav>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {renderTabContent()}
      </div>
    </div>
  );
};
