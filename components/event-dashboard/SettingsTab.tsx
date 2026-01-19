
import React, { useState, useEffect } from 'react';
import { Save, FileText, Clock, MapPin, Image as ImageIcon, Globe } from 'lucide-react';
import { Event } from '../../types';

interface SettingsTabProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ event, onUpdateEvent }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
      title: event.title,
      date: event.date,
      endDate: event.endDate || '',
      isMultiDay: event.isMultiDay,
      location: event.location,
      imageUrl: event.imageUrl || '',
      status: event.status
  });

  // Sync settings state only when specific settings props change
  useEffect(() => {
    setSettingsForm({
        title: event.title,
        date: event.date,
        endDate: event.endDate || '',
        isMultiDay: event.isMultiDay,
        location: event.location,
        imageUrl: event.imageUrl || '',
        status: event.status
    });
  }, [event.title, event.date, event.endDate, event.isMultiDay, event.location, event.imageUrl, event.status]);

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      setSettingsForm(prev => ({
          ...prev,
          [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
  };

  const handleSaveSettings = () => {
      setIsSaving(true);
      setTimeout(() => {
          onUpdateEvent({
              ...event,
              ...settingsForm
          });
          setIsSaving(false);
      }, 800);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 animate-in fade-in">
      <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Event Settings</h3>
            <p className="text-sm text-slate-500">Manage general details and configuration.</p>
          </div>
          <button 
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 flex items-center gap-2 disabled:opacity-70"
          >
             {isSaving ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span> : <Save size={18} />}
             Save Changes
          </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
         <div className="space-y-8">
             {/* General Info */}
             <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 pb-2">
                    <FileText size={14} /> General Information
                </h4>
                
                <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Event Title</label>
                    <input 
                        name="title"
                        value={settingsForm.title}
                        onChange={handleSettingsChange}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Event Status</label>
                    <select 
                        name="status"
                        value={settingsForm.status}
                        onChange={handleSettingsChange}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                    >
                        <option value="Draft">Draft</option>
                        <option value="Live">Live</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>
             </section>

             {/* Date & Time */}
             <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Clock size={14} /> Date & Duration
                </h4>

                <div className="flex bg-slate-50 rounded-lg border border-slate-200 p-1 w-fit">
                     <button 
                        onClick={() => setSettingsForm(p => ({ ...p, isMultiDay: false, endDate: '' }))}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${!settingsForm.isMultiDay ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                     >
                        Single Day
                     </button>
                     <button 
                        onClick={() => setSettingsForm(p => ({ ...p, isMultiDay: true }))}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${settingsForm.isMultiDay ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                     >
                        Multi-Day
                     </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700">{settingsForm.isMultiDay ? 'Start Date' : 'Event Date'}</label>
                        <input 
                            type="date"
                            name="date"
                            value={settingsForm.date}
                            onChange={handleSettingsChange}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                        />
                    </div>
                    {settingsForm.isMultiDay && (
                        <div className="space-y-1.5 animate-in fade-in">
                            <label className="text-sm font-bold text-slate-700">End Date</label>
                            <input 
                                type="date"
                                name="endDate"
                                value={settingsForm.endDate}
                                onChange={handleSettingsChange}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                            />
                        </div>
                    )}
                </div>
             </section>
         </div>

         <div className="space-y-8">
             {/* Location */}
             <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 pb-2">
                    <MapPin size={14} /> Venue & Location
                </h4>
                
                <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Location Name / Address</label>
                    <input 
                        name="location"
                        value={settingsForm.location}
                        onChange={handleSettingsChange}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                    />
                </div>
             </section>

             {/* Branding */}
             <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 pb-2">
                    <ImageIcon size={14} /> Branding & Visuals
                </h4>
                
                <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Hero Image URL</label>
                    <div className="relative">
                        <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            name="imageUrl"
                            value={settingsForm.imageUrl}
                            onChange={handleSettingsChange}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                        />
                    </div>
                </div>

                {/* Image Preview */}
                <div className="mt-4 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 h-40 relative group">
                    {settingsForm.imageUrl ? (
                        <img src={settingsForm.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 gap-2">
                            <ImageIcon size={20} /> <span className="text-sm">No image set</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white text-xs font-bold">Preview</span>
                    </div>
                </div>
             </section>
         </div>
      </div>
    </div>
  );
};
