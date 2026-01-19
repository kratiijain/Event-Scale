
import React, { useState } from 'react';
import { Event, UserProfile, Attendee, EventStatus, SAProvince } from '../types';
import { LogOut, MapPin, Calendar, ArrowRight, User, Ticket, CheckCircle, Settings, Save, Check } from 'lucide-react';
import { PROVINCES } from '../constants';

interface UserPortalProps {
  user: UserProfile;
  events: Event[];
  myRegistrations: Attendee[];
  onLogout: () => void;
  onSelectEvent: (event: Event) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const UserPortal: React.FC<UserPortalProps> = ({ user, events, myRegistrations, onLogout, onSelectEvent, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'my-tickets' | 'profile'>('browse');
  
  // Profile Editing State
  const [profileForm, setProfileForm] = useState<UserProfile>(user);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const liveEvents = events.filter(e => e.status === EventStatus.LIVE);
  
  // Find full event details for registrations
  const myEvents = myRegistrations.map(reg => {
      const evt = events.find(e => e.id === reg.eventId);
      return { registration: reg, event: evt };
  }).filter(item => item.event !== undefined);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      
      // Simulate API call
      setTimeout(() => {
          onUpdateProfile(profileForm);
          setIsSaving(false);
          setSaveMessage('Profile updated successfully!');
          setTimeout(() => setSaveMessage(null), 3000);
      }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
         <div className="max-w-5xl mx-auto px-6 h-16 flex justify-between items-center">
             <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">E</div>
                 <span className="font-bold text-slate-900 text-lg">EventScale</span>
             </div>
             
             <div className="flex items-center gap-4">
                 <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
                     <User size={14} />
                     <span className="font-medium">{user.firstName} {user.lastName}</span>
                 </div>
                 <button onClick={onLogout} className="text-slate-400 hover:text-slate-600 p-2" title="Logout">
                     <LogOut size={20} />
                 </button>
             </div>
         </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
         {/* Tabs */}
         <div className="flex gap-6 border-b border-slate-200 mb-8 overflow-x-auto">
            <button 
                onClick={() => setActiveTab('browse')}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'browse' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Calendar size={18} /> Browse Events
            </button>
            <button 
                onClick={() => setActiveTab('my-tickets')}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'my-tickets' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Ticket size={18} /> My Registrations
            </button>
            <button 
                onClick={() => { setActiveTab('profile'); setProfileForm(user); }}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'profile' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Settings size={18} /> My Profile
            </button>
         </div>

         {activeTab === 'browse' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
                {liveEvents.map(event => (
                    <div key={event.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-all">
                        <div className="h-40 bg-slate-200 relative">
                            {event.imageUrl ? (
                                <img src={event.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <Calendar size={32} />
                                </div>
                            )}
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-slate-900 text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
                                {event.isMultiDay ? 'Multi-Day' : 'Single Day'}
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="font-bold text-slate-900 text-lg mb-2 leading-tight">{event.title}</h3>
                            <div className="space-y-2 mb-6">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Calendar size={14} className="text-primary-500" />
                                    {event.date}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <MapPin size={14} className="text-primary-500" />
                                    {event.location}
                                </div>
                            </div>
                            <button 
                                onClick={() => onSelectEvent(event)}
                                className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 group-hover:bg-primary-600"
                            >
                                Register Now <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
         )}

         {activeTab === 'my-tickets' && (
             <div className="space-y-4 animate-in fade-in">
                 {myEvents.length > 0 ? (
                     myEvents.map(({ registration, event }) => (
                         <div key={registration.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                             <div className="flex items-center gap-4">
                                 <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-xl flex flex-col items-center justify-center border border-emerald-100 shrink-0">
                                    <span className="text-xs font-bold uppercase">{new Date(event!.date).toLocaleString('default', { month: 'short' })}</span>
                                    <span className="text-xl font-bold">{new Date(event!.date).getDate()}</span>
                                 </div>
                                 <div>
                                     <h3 className="font-bold text-slate-900 text-lg">{event?.title}</h3>
                                     <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                                         <span className="flex items-center gap-1"><MapPin size={12}/> {event?.location}</span>
                                         <span className="flex items-center gap-1"><Ticket size={12}/> {registration.ticketType}</span>
                                     </div>
                                 </div>
                             </div>
                             
                             <div className="flex items-center gap-4 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0">
                                 <div className="flex-1 md:text-right">
                                     <p className="text-xs text-slate-400 uppercase font-bold">Registration ID</p>
                                     <p className="font-mono text-sm text-slate-700">{registration.id}</p>
                                 </div>
                                 <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${registration.checkedIn ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                                    {registration.checkedIn ? <><CheckCircle size={12}/> Checked In</> : 'Confirmed'}
                                 </div>
                             </div>
                         </div>
                     ))
                 ) : (
                     <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                         <Ticket size={48} className="mx-auto text-slate-300 mb-4" />
                         <h3 className="text-slate-900 font-bold mb-2">No Registrations Yet</h3>
                         <p className="text-slate-500 text-sm mb-6">You haven't registered for any events yet.</p>
                         <button onClick={() => setActiveTab('browse')} className="text-primary-600 font-bold hover:underline">Browse Events</button>
                     </div>
                 )}
             </div>
         )}

         {activeTab === 'profile' && (
             <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                 <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                     <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                         <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                             <User size={20} className="text-slate-400" /> Edit Profile
                         </h3>
                         {saveMessage && (
                             <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                                 <CheckCircle size={14} /> {saveMessage}
                             </span>
                         )}
                     </div>
                     <form onSubmit={handleSaveProfile} className="p-8 space-y-6">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">First Name</label>
                                 <input 
                                     required
                                     name="firstName"
                                     value={profileForm.firstName}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                 />
                             </div>
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">Last Name</label>
                                 <input 
                                     required
                                     name="lastName"
                                     value={profileForm.lastName}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                 />
                             </div>
                         </div>

                         <div className="space-y-1.5">
                             <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                             <input 
                                 required
                                 type="email"
                                 name="email"
                                 value={profileForm.email}
                                 onChange={handleProfileChange}
                                 className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                             />
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">Mobile Number</label>
                                 <input 
                                     required
                                     name="mobile"
                                     value={profileForm.mobile}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                 />
                             </div>
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">Date of Birth</label>
                                 <input 
                                     required
                                     type="date"
                                     name="dob"
                                     value={profileForm.dob}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                 />
                             </div>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">Province</label>
                                 <select 
                                     name="province"
                                     value={profileForm.province}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all bg-white"
                                 >
                                     {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                                 </select>
                             </div>
                             <div className="space-y-1.5">
                                 <label className="text-xs font-bold text-slate-500 uppercase">City / Town</label>
                                 <input 
                                     required
                                     name="city"
                                     value={profileForm.city}
                                     onChange={handleProfileChange}
                                     className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                 />
                             </div>
                         </div>

                         <div className="pt-6 border-t border-slate-100 flex justify-end">
                             <button 
                                 type="submit"
                                 disabled={isSaving}
                                 className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95 flex items-center gap-2 disabled:opacity-70"
                             >
                                 {isSaving ? 'Saving...' : 'Save Changes'} 
                                 {!isSaving && <Save size={18} />}
                             </button>
                         </div>
                     </form>
                 </div>
             </div>
         )}
      </div>
    </div>
  );
};
