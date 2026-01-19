
import React, { useState } from 'react';
import { Event, EventStatus, FormField } from '../types';
import { SYSTEM_FIELD_DEFINITIONS } from '../constants';
import { 
  ArrowLeft, Calendar, MapPin, Image as ImageIcon, 
  Info, Sparkles, Check, ChevronRight, Globe, Lock,
  Plus, Trash2, AlignLeft, Scissors, Utensils, Clock
} from 'lucide-react';

interface CreateEventProps {
  onBack: () => void;
  onSave: (event: Event) => void;
}

export const CreateEvent: React.FC<CreateEventProps> = ({ onBack, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    endDate: '',
    isMultiDay: false,
    location: '',
    imageUrl: '',
    status: EventStatus.DRAFT,
  });

  const [additionalFields, setAdditionalFields] = useState<FormField[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const addTShirtField = () => {
    setAdditionalFields(prev => [...prev, {
      id: `fld_${Date.now()}`,
      type: 'select',
      label: 'T-Shirt Size',
      required: true,
      options: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
      placeholder: 'Select a size'
    }]);
  };

  const addDietaryField = () => {
    setAdditionalFields(prev => [...prev, {
      id: `fld_${Date.now()}`,
      type: 'select',
      label: 'Dietary Requirements',
      required: false,
      options: ['None', 'Vegetarian', 'Vegan', 'Halal', 'Kosher', 'Gluten Free', 'Nut Allergy'],
      placeholder: 'Select dietary requirement'
    }]);
  };

  const addCustomField = () => {
    const label = prompt("Enter a label for the custom field (e.g. 'Company Name')");
    if (!label) return;
    
    setAdditionalFields(prev => [...prev, {
      id: `fld_${Date.now()}`,
      type: 'text',
      label: label,
      required: false,
      placeholder: ''
    }]);
  };

  const removeAdditionalField = (id: string) => {
    setAdditionalFields(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
      // Map system definitions to FormField with IDs - IMPORTANT: Include all profile defaults
      const systemFieldsWithIds: FormField[] = SYSTEM_FIELD_DEFINITIONS.map((def, idx) => ({ 
        ...def, 
        id: `sys_${def.systemKey || idx}_${Date.now()}` 
      }));

      const newEvent: Event = {
        id: `evt-${Math.random().toString(36).substr(2, 9)}`,
        organiserId: 'temp', // Placeholder, will be overwritten by parent
        ...formData,
        capacity: 0, // Initial capacity is 0 until tickets are added
        registrations: 0,
        views: 0,
        revenue: 0,
        // Combine system fields with any new custom fields
        formConfig: [...systemFieldsWithIds, ...additionalFields],
        customFields: [] // Deprecated but kept for type compat if needed
      };
      
      onSave(newEvent);
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200 shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Create New Event</h2>
          <p className="text-slate-500 text-sm">Fill in the details below to launch your event registration.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-2 space-y-6">
          <form id="create-event-form" onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-8 space-y-8">
              {/* Section 1: Basic Details */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                    <Sparkles size={18} />
                  </div>
                  <h3 className="font-bold text-slate-900">General Information</h3>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Event Title</label>
                    <input 
                      required
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g. Annual Tech Conference 2025"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-sm"
                    />
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between mb-4">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                             <Clock size={14} /> Event Duration
                          </label>
                          <div className="flex bg-white rounded-lg border border-slate-200 p-1">
                             <button 
                                type="button"
                                onClick={() => setFormData(p => ({ ...p, isMultiDay: false, endDate: '' }))}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${!formData.isMultiDay ? 'bg-primary-100 text-primary-700' : 'text-slate-500 hover:text-slate-900'}`}
                             >
                                Single Day
                             </button>
                             <button 
                                type="button"
                                onClick={() => setFormData(p => ({ ...p, isMultiDay: true }))}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${formData.isMultiDay ? 'bg-primary-100 text-primary-700' : 'text-slate-500 hover:text-slate-900'}`}
                             >
                                Multi-Day
                             </button>
                          </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                             {formData.isMultiDay ? 'Start Date' : 'Event Date'}
                          </label>
                          <div className="relative">
                            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                              required
                              type="date"
                              name="date"
                              value={formData.date}
                              onChange={handleInputChange}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-sm bg-white"
                            />
                          </div>
                        </div>
                        {formData.isMultiDay && (
                            <div className="space-y-1.5 animate-in fade-in slide-in-from-left-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">End Date</label>
                              <div className="relative">
                                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input 
                                  required={formData.isMultiDay}
                                  type="date"
                                  name="endDate"
                                  value={formData.endDate}
                                  onChange={handleInputChange}
                                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-sm bg-white"
                                />
                              </div>
                            </div>
                        )}
                      </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Venue / Location</label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        required
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="e.g. Sandton Convention Centre or Online"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Section 2: Visuals */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <ImageIcon size={18} />
                  </div>
                  <h3 className="font-bold text-slate-900">Event Branding</h3>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hero Image URL</label>
                  <div className="relative">
                    <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 italic">Leave empty to use a default placeholder image.</p>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Section 3: Registration Form */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <AlignLeft size={18} />
                  </div>
                  <h3 className="font-bold text-slate-900">Registration Form Customization</h3>
                </div>
                
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                   <p className="text-xs text-slate-500 mb-3 font-medium">Standard profile fields (Name, Email, Mobile, Location, etc.) are included automatically. You can add extra questions below.</p>
                   
                   <div className="space-y-2">
                      {additionalFields.map(field => (
                         <div key={field.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200 text-sm shadow-sm animate-in fade-in slide-in-from-left-2">
                            <div className="flex items-center gap-2">
                               {field.label.toLowerCase().includes('shirt') ? <Scissors size={14} className="text-slate-400"/> : 
                                field.label.toLowerCase().includes('diet') ? <Utensils size={14} className="text-slate-400"/> : 
                                <AlignLeft size={14} className="text-slate-400"/>}
                               <span className="font-medium text-slate-700">{field.label}</span>
                               <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 uppercase">{field.type}</span>
                            </div>
                            <button onClick={() => removeAdditionalField(field.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                               <Trash2 size={14} />
                            </button>
                         </div>
                      ))}
                   </div>

                   <div className="flex gap-2 mt-4 flex-wrap">
                      <button 
                        type="button"
                        onClick={addTShirtField}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-primary-200 hover:text-primary-600 text-slate-600 text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                      >
                         <Scissors size={14} /> + T-Shirt Size
                      </button>
                      <button 
                        type="button"
                        onClick={addDietaryField}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-primary-200 hover:text-primary-600 text-slate-600 text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                      >
                         <Utensils size={14} /> + Dietary Req
                      </button>
                      <button 
                        type="button"
                        onClick={addCustomField}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-primary-200 hover:text-primary-600 text-slate-600 text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                      >
                         <Plus size={14} /> + Custom Question
                      </button>
                   </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Section 4: Publishing */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Lock size={18} />
                  </div>
                  <h3 className="font-bold text-slate-900">Visibility & Status</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    onClick={() => setFormData(f => ({...f, status: EventStatus.DRAFT}))}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.status === EventStatus.DRAFT ? 'border-primary-500 bg-primary-50/30' : 'border-slate-100 bg-slate-50 hover:border-slate-200'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Draft</span>
                      {formData.status === EventStatus.DRAFT && <Check size={16} className="text-primary-600" />}
                    </div>
                    <p className="text-sm font-semibold text-slate-900">Internal Use Only</p>
                    <p className="text-[10px] text-slate-500 mt-1">Ready for setup but not public.</p>
                  </div>

                  <div 
                    onClick={() => setFormData(f => ({...f, status: EventStatus.LIVE}))}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.status === EventStatus.LIVE ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 hover:border-slate-200'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Live</span>
                      {formData.status === EventStatus.LIVE && <Check size={16} className="text-emerald-600" />}
                    </div>
                    <p className="text-sm font-semibold text-slate-900">Open Registration</p>
                    <p className="text-[10px] text-slate-500 mt-1">Visible to public immediately.</p>
                  </div>
                </div>
              </section>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                type="button" 
                onClick={onBack}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/20 active:scale-95 flex items-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                ) : (
                  <>Create Event <ChevronRight size={16} /></>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Preview Column */}
        <div className="space-y-6">
          <div className="sticky top-8">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Real-time Preview</h4>
            
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
               <div className="h-44 relative bg-slate-100">
                  {formData.imageUrl ? (
                    <img src={formData.imageUrl} className="w-full h-full object-cover transition-opacity duration-500" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                      <ImageIcon size={48} className="mb-2 opacity-50" />
                      <span className="text-xs font-medium">Image Preview</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute top-4 right-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border border-white/20
                      ${formData.status === EventStatus.LIVE ? 'bg-emerald-500/80 text-white' : 'bg-slate-500/80 text-white'}
                    `}>
                      {formData.status}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h5 className="text-white font-bold text-lg leading-tight truncate">
                      {formData.title || 'Event Title Goes Here'}
                    </h5>
                  </div>
               </div>
               
               <div className="p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-slate-500">
                      <Calendar size={14} className="text-primary-500" />
                      <span className="text-xs font-medium">
                        {formData.date || 'Select a date'}
                        {formData.isMultiDay && formData.endDate && ` - ${formData.endDate}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500">
                      <MapPin size={14} className="text-primary-500" />
                      <span className="text-xs font-medium truncate">{formData.location || 'Specify location'}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-50">
                     <p className="text-xs text-slate-500 italic">Registration capacity will be determined by ticket types.</p>
                  </div>
               </div>
            </div>

            <div className="mt-6 p-6 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/20">
               <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Info size={20} />
                  </div>
                  <h5 className="font-bold">Next Steps</h5>
               </div>
               <ul className="space-y-3 text-xs text-indigo-100">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-1.5" />
                    After creation, you must add Ticket Types to enable registration.
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-1.5" />
                    Download the QR Check-in app for your event staff.
                  </li>
               </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
