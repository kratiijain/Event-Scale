
import React, { useState, useEffect, useRef } from 'react';
import { Event, UserProfile, SAProvince, UserAnswer, Voucher } from '../types';
import { PROVINCES, MOCK_USERS } from '../constants';
import { User, Mail, Phone, Calendar, MapPin, CheckCircle, ArrowRight, ShieldCheck, Info, Lock, ChevronLeft, ChevronRight, ChevronDown, ListCheck, AlertCircle, Tag, TicketPercent, X } from 'lucide-react';

interface RegistrationSimulatorProps {
  events: Event[];
  onSaveProfile?: (profile: UserProfile) => void;
}

// Improved Large Date Picker Component for DOB
const DatePicker = ({ value, onChange, onClose }: { value: string, onChange: (date: string) => void, onClose: () => void }) => {
  const yearsContainerRef = useRef<HTMLDivElement>(null);

  const parseDate = (val: string) => {
    if (!val) return new Date(1995, 0, 1); // Default to 1995 for DOB context
    
    // Handle DD-MM-YYYY format
    const parts = val.split('-');
    if (parts.length === 3 && parts[2].length === 4) {
       const d = parseInt(parts[0], 10);
       const m = parseInt(parts[1], 10) - 1;
       const y = parseInt(parts[2], 10);
       const date = new Date(y, m, d);
       if (!isNaN(date.getTime())) return date;
    }
    
    // Fallback for standard ISO strings
    const date = new Date(val);
    return isNaN(date.getTime()) ? new Date(1995, 0, 1) : date;
  };

  const [currentDate, setCurrentDate] = useState(parseDate(value));
  const [view, setView] = useState<'days' | 'months' | 'years'>('days');

  const currentYear = new Date().getFullYear();
  // Range for DOB: Current Year down to 1900
  const years = Array.from({length: 125}, (_, i) => currentYear - i); 

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const handleDateClick = (day: number) => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${d}-${month}-${year}`);
    onClose();
  };

  const handleMonthClick = (monthIndex: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), monthIndex, 1));
    setView('days');
  };

  const handleYearClick = (year: number) => {
    setCurrentDate(new Date(year, currentDate.getMonth(), 1));
    setView('months');
  };

  const changeMonth = (increment: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1));
  };

  // Auto-scroll to selected year when switching views
  useEffect(() => {
    if (view === 'years' && yearsContainerRef.current) {
      const el = document.getElementById(`year-${currentDate.getFullYear()}`);
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    }
  }, [view]);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-transparent" onClick={onClose}></div>
      <div className="absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 w-[340px] sm:w-[380px] animate-in fade-in zoom-in-95 duration-200 left-0 origin-top-left ring-1 ring-slate-900/5">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-50">
          {view === 'days' ? (
             <button onClick={(e) => {e.preventDefault(); changeMonth(-1)}} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-primary-600 transition-colors">
               <ChevronLeft size={20}/>
             </button>
          ) : (
            <div className="w-9"></div> 
          )}
          
          <div className="flex gap-2">
            <button 
                onClick={(e) => {e.preventDefault(); setView('months')}}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${view === 'months' ? 'bg-slate-900 text-white shadow-md' : 'hover:bg-slate-50 text-slate-700'}`}
            >
                {months[currentDate.getMonth()]}
            </button>
            <button 
                onClick={(e) => {e.preventDefault(); setView('years')}}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${view === 'years' ? 'bg-slate-900 text-white shadow-md' : 'hover:bg-slate-50 text-slate-700'}`}
            >
                {currentDate.getFullYear()}
            </button>
          </div>

          {view === 'days' ? (
             <button onClick={(e) => {e.preventDefault(); changeMonth(1)}} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-primary-600 transition-colors">
               <ChevronRight size={20}/>
             </button>
          ) : (
            <div className="w-9"></div> 
          )}
        </div>

        {/* Days View */}
        {view === 'days' && (
          <div className="animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="grid grid-cols-7 mb-2">
              {days.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">{d.slice(0,3)}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({length: getFirstDayOfMonth(currentDate)}).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({length: getDaysInMonth(currentDate)}).map((_, i) => {
                const day = i + 1;
                const dStr = String(day).padStart(2, '0');
                const mStr = String(currentDate.getMonth() + 1).padStart(2, '0');
                const yStr = currentDate.getFullYear();
                const checkStr = `${dStr}-${mStr}-${yStr}`;
                const isSel = value === checkStr;
                const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();

                return (
                  <button
                    key={day}
                    onClick={(e) => { e.preventDefault(); handleDateClick(day); }}
                    className={`h-10 w-10 flex items-center justify-center text-sm font-medium rounded-xl transition-all
                      ${isSel 
                        ? 'bg-primary-600 text-white shadow-md scale-105 font-bold' 
                        : isToday 
                            ? 'text-primary-600 border border-primary-200 font-bold' 
                            : 'text-slate-700 hover:bg-slate-50'}
                    `}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Months View */}
        {view === 'months' && (
            <div className="grid grid-cols-3 gap-3 animate-in zoom-in-95 duration-200 py-2">
                {months.map((m, i) => (
                    <button
                        key={m}
                        onClick={(e) => { e.preventDefault(); handleMonthClick(i); }}
                        className={`py-3 rounded-xl text-sm font-semibold transition-all border
                            ${currentDate.getMonth() === i
                                ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                                : 'bg-white text-slate-600 border-slate-100 hover:border-primary-200 hover:text-primary-600 hover:bg-primary-50'
                            }
                        `}
                    >
                        {m.slice(0, 3)}
                    </button>
                ))}
            </div>
        )}

        {/* Years View */}
        {view === 'years' && (
          <div ref={yearsContainerRef} className="h-72 overflow-y-auto grid grid-cols-3 gap-3 pr-1 custom-scrollbar p-1 animate-in zoom-in-95 duration-200">
            {years.map(year => (
              <button
                key={year}
                id={`year-${year}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleYearClick(year);
                }}
                className={`py-3 rounded-xl text-base font-semibold transition-all border
                  ${currentDate.getFullYear() === year 
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md' 
                    : 'bg-white text-slate-600 border-slate-100 hover:border-primary-200 hover:text-primary-600 hover:bg-primary-50'}
                `}
              >
                {year}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
};

export const RegistrationSimulator: React.FC<RegistrationSimulatorProps> = ({ events, onSaveProfile }) => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(events[0] || null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Voucher State
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [showVoucherError, setShowVoucherError] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dob: '',
    mobile: '',
    province: SAProvince.WESTERN_CAPE,
    city: '',
    password: '',
    createProfile: false
  });

  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, any>>({});
  const [surveyErrors, setSurveyErrors] = useState<Record<string, string>>({});

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'register' | 'survey' | 'success'>('register');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate pricing for display
  const ticketPrices = selectedEvent?.ticketTypes?.map(t => t.price) || [];
  const minPrice = ticketPrices.length > 0 ? Math.min(...ticketPrices) : 0;
  const maxPrice = ticketPrices.length > 0 ? Math.max(...ticketPrices) : 0;

  // Pricing with Voucher applied
  let displayMin = minPrice;
  let displayMax = maxPrice;

  if (appliedVoucher) {
      if (appliedVoucher.type === 'percentage') {
          displayMin = Math.max(0, minPrice - (minPrice * appliedVoucher.value / 100));
          displayMax = Math.max(0, maxPrice - (maxPrice * appliedVoucher.value / 100));
      } else {
          displayMin = Math.max(0, minPrice - appliedVoucher.value);
          displayMax = Math.max(0, maxPrice - appliedVoucher.value);
      }
  }

  const priceDisplay = ticketPrices.length === 0 
      ? 'TBA' 
      : (displayMin === 0 && displayMax === 0) 
          ? 'FREE'
          : (displayMin === 0)
              ? `FREE - R ${displayMax.toLocaleString()}`
              : (displayMin === displayMax)
                  ? `R ${displayMin.toLocaleString()}`
                  : `R ${displayMin.toLocaleString()} - R ${displayMax.toLocaleString()}`;
  
  // Sync form when logging in/out
  useEffect(() => {
    if (isLoggedIn && currentUser) {
      // Convert mock data YYYY-MM-DD to DD-MM-YYYY if necessary
      let formattedDob = currentUser.dob;
      if (currentUser.dob && currentUser.dob.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [y, m, d] = currentUser.dob.split('-');
        formattedDob = `${d}-${m}-${y}`;
      }

      setFormData({
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        email: currentUser.email,
        dob: formattedDob,
        mobile: currentUser.mobile,
        province: currentUser.province,
        city: currentUser.city,
        password: '',
        createProfile: false
      });
      setErrors({});
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        dob: '',
        mobile: '',
        province: SAProvince.WESTERN_CAPE,
        city: '',
        password: '',
        createProfile: false
      });
      setErrors({});
    }
  }, [isLoggedIn, currentUser]);

  const handleLoginToggle = () => {
    if (isLoggedIn) {
      setIsLoggedIn(false);
      setCurrentUser(null);
    } else {
      setIsLoggedIn(true);
      // Log in as a random mock user for demo
      const randomUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
      setCurrentUser(randomUser);
    }
  };

  const handleApplyVoucher = () => {
      if (!selectedEvent || !selectedEvent.vouchers) return;
      
      const found = selectedEvent.vouchers.find(v => v.code === voucherCode.toUpperCase() && v.active);
      
      if (found && found.usedCount < found.usageLimit) {
          setAppliedVoucher(found);
      } else {
          setAppliedVoucher(null);
          setShowVoucherError(true);
      }
  };

  const handleRemoveVoucher = () => {
      setAppliedVoucher(null);
      setVoucherCode('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear specific error when user types
    if (errors[name]) {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[name];
            return newErrors;
        });
    }
  };

  const handleSurveyChange = (fieldId: string, value: any) => {
      setSurveyAnswers(prev => ({ ...prev, [fieldId]: value }));
      if (surveyErrors[fieldId]) {
          setSurveyErrors(prev => {
              const n = { ...prev };
              delete n[fieldId];
              return n;
          });
      }
  };

  const calculateAge = (dateString: string) => {
    if (!dateString) return null;
    let birthday: Date;
    // Handle DD-MM-YYYY format
    const parts = dateString.split('-');
    if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
        birthday = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    } else {
        birthday = new Date(dateString);
    }
    
    if (isNaN(birthday.getTime())) return null;
    const ageDifMs = Date.now() - birthday.getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Surname is required';
    if (!formData.email.trim()) newErrors.email = 'Email Address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    
    if (!formData.mobile.trim()) newErrors.mobile = 'Mobile Number is required';
    if (!formData.dob.trim()) newErrors.dob = 'Date of Birth is required';
    if (!formData.city.trim()) newErrors.city = 'City / Town is required';
    
    if (formData.createProfile && !formData.password.trim()) {
        newErrors.password = 'Password is required to create a profile';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }

    setIsSubmitting(true);
    
    // Simulate API Call
    setTimeout(() => {
      // If a voucher was used, increment its usage count in mock data (conceptually)
      if (appliedVoucher) {
          console.log(`Voucher ${appliedVoucher.code} used. Count incremented.`);
      }

      if (formData.createProfile && onSaveProfile) {
        const newProfile: UserProfile = {
          id: `u-${Math.random().toString(36).substr(2, 9)}`,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          dob: formData.dob,
          mobile: formData.mobile,
          province: formData.province,
          city: formData.city,
          createdAt: new Date().toISOString().split('T')[0],
          additionalInfo: []
        };
        onSaveProfile(newProfile);
      }
      
      setIsSubmitting(false);
      
      // Check if survey exists, otherwise go to success
      if (selectedEvent?.surveyConfig && selectedEvent.surveyConfig.length > 0) {
          setStep('survey');
      } else {
          setStep('success');
      }
    }, 1200);
  };

  const handleSurveySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Validate Survey
      const newErrors: Record<string, string> = {};
      selectedEvent?.surveyConfig?.forEach(field => {
          if (field.required && field.type !== 'header') {
              if (field.type === 'checkbox') {
                  // Checkboxes might be optional usually, but if marked required, it acts as "must agree"
                  if (!surveyAnswers[field.id]) newErrors[field.id] = 'This field is required';
              } else if (!surveyAnswers[field.id] || surveyAnswers[field.id].toString().trim() === '') {
                  newErrors[field.id] = 'This field is required';
              }
          }
      });

      if (Object.keys(newErrors).length > 0) {
          setSurveyErrors(newErrors);
          return;
      }

      setIsSubmitting(true);
      setTimeout(() => {
          setIsSubmitting(false);
          setStep('success');
      }, 800);
  };

  if (step === 'success') {
    return (
      <div className="max-w-2xl mx-auto p-12 bg-white rounded-3xl shadow-xl border border-slate-100 text-center animate-fade-in">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Registration Complete!</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">
          A confirmation email has been sent to <strong className="text-slate-900">{formData.email}</strong>.<br />
          {formData.createProfile ? (
            <span className="inline-block mt-4 p-3 bg-primary-50 text-primary-700 rounded-xl text-sm font-medium border border-primary-100">
              Your profile has been successfully created! You can now use your email and password to register for future events instantly.
            </span>
          ) : (
            "Thank you for registering. We look forward to seeing you at the event!"
          )}
        </p>
        <button 
          onClick={() => { setStep('register'); setFormData(f => ({...f, createProfile: false, password: ''})); setErrors({}); setSurveyAnswers({}); setSurveyErrors({}); setAppliedVoucher(null); setVoucherCode(''); }}
          className="bg-primary-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-500/20"
        >
          Return to Events
        </button>
      </div>
    );
  }

  // Helper for error classes
  const getInputClass = (hasError: boolean) => `w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-4 outline-none transition-all text-sm ${hasError ? 'border-red-500 bg-red-50 text-red-900 focus:border-red-500 focus:ring-red-200 placeholder-red-300' : 'border-slate-200 focus:ring-primary-500/10 focus:border-primary-500'}`;
  const getSimpleInputClass = (hasError: boolean) => `w-full px-4 py-3 rounded-xl border focus:ring-4 outline-none transition-all text-sm ${hasError ? 'border-red-500 bg-red-50 text-red-900 focus:border-red-500 focus:ring-red-200 placeholder-red-300' : 'border-slate-200 focus:ring-primary-500/10 focus:border-primary-500'}`;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in relative">
      
      {/* Voucher Error Modal */}
      {showVoucherError && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95 text-center">
                  <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <AlertCircle size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Code Invalid or Expired</h3>
                  <p className="text-sm text-slate-500 mb-6">
                      The voucher code you entered is either incorrect, has expired, or has reached its usage limit.
                  </p>
                  <button 
                    onClick={() => setShowVoucherError(false)}
                    className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                  >
                      Close
                  </button>
              </div>
          </div>
      )}

      {/* Simulation Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Public Experience</p>
            <p className="text-sm font-bold text-slate-900">Registration Simulator</p>
          </div>
        </div>
        <button 
          onClick={handleLoginToggle}
          disabled={step === 'survey'}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border shadow-sm ${
            isLoggedIn 
            ? 'bg-slate-900 text-white border-slate-900' 
            : 'bg-white text-primary-600 border-primary-200 hover:bg-primary-50'
          } ${step === 'survey' ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoggedIn ? `Logout (${currentUser?.firstName})` : 'Simulate Login'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Event Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="h-32 bg-slate-200 relative">
               {selectedEvent?.imageUrl ? (
                 <img src={selectedEvent.imageUrl} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                   <Calendar size={32} />
                 </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
               <div className="absolute bottom-3 left-4">
                  <p className="text-white font-bold text-sm truncate">{selectedEvent?.title}</p>
               </div>
             </div>
             <div className="p-6">
                <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-widest text-slate-400">Event Summary</h3>
                <div className="space-y-4">
                   <div className="flex gap-3 text-sm">
                      <Calendar size={16} className="text-primary-500 shrink-0" />
                      <span className="text-slate-600 font-medium">{selectedEvent?.date}</span>
                   </div>
                   <div className="flex gap-3 text-sm">
                      <MapPin size={16} className="text-primary-500 shrink-0" />
                      <span className="text-slate-600 font-medium">{selectedEvent?.location}</span>
                   </div>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-100">
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Registration Fee</span>
                      <div className="text-right">
                         {appliedVoucher && (
                            <span className="block text-xs text-slate-400 line-through decoration-slate-400 mb-0.5">
                                {ticketPrices.length > 0 && minPrice !== maxPrice 
                                  ? `R ${minPrice} - R ${maxPrice}`
                                  : minPrice > 0 ? `R ${minPrice}` : ''}
                            </span>
                         )}
                         <span className="font-bold text-slate-900 text-lg">{priceDisplay}</span>
                      </div>
                   </div>
                   {appliedVoucher && (
                       <div className="mt-2 bg-emerald-50 border border-emerald-100 rounded-lg p-2 flex items-center gap-2 text-xs font-bold text-emerald-700">
                           <TicketPercent size={14} />
                           <span>Voucher Applied: {appliedVoucher.code} ({appliedVoucher.type === 'percentage' ? `-${appliedVoucher.value}%` : `-R${appliedVoucher.value}`})</span>
                       </div>
                   )}
                </div>
             </div>
          </div>

          <div className="bg-primary-50 p-6 rounded-2xl border border-primary-100 flex gap-4">
            <div className="shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
              <Info size={18} />
            </div>
            <div>
              <h4 className="text-primary-900 font-bold text-sm mb-1">Smart Registration</h4>
              <p className="text-primary-700 text-xs leading-relaxed">
                Profiles save user data across all events on our platform. South African mobile numbers and provinces are pre-validated.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Registration Form or Survey */}
        <div className="lg:col-span-2">
          {step === 'register' && (
              <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8 animate-in slide-in-from-right duration-300">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Register for Event</h2>

                {/* Profile Info Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.firstName ? 'text-red-500' : 'text-slate-400'}`}>First Name</label>
                    <div className="relative group">
                      <User size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.firstName ? 'text-red-500' : 'text-slate-300 group-focus-within:text-primary-500'}`} />
                      <input 
                        required name="firstName" value={formData.firstName} onChange={handleInputChange}
                        className={getInputClass(!!errors.firstName)}
                        placeholder="e.g. Sipho"
                      />
                    </div>
                    {errors.firstName && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.firstName}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.lastName ? 'text-red-500' : 'text-slate-400'}`}>Surname</label>
                    <input 
                      required name="lastName" value={formData.lastName} onChange={handleInputChange}
                      className={getSimpleInputClass(!!errors.lastName)}
                      placeholder="e.g. Zulu"
                    />
                    {errors.lastName && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.lastName}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.email ? 'text-red-500' : 'text-slate-400'}`}>Email Address</label>
                    <div className="relative group">
                      <Mail size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.email ? 'text-red-500' : 'text-slate-300 group-focus-within:text-primary-500'}`} />
                      <input 
                        required type="email" name="email" value={formData.email} onChange={handleInputChange}
                        className={getInputClass(!!errors.email)}
                        placeholder="name@example.co.za"
                      />
                    </div>
                    {errors.email && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.mobile ? 'text-red-500' : 'text-slate-400'}`}>Mobile (e.g. +27821234567)</label>
                    <div className="relative group">
                      <Phone size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.mobile ? 'text-red-500' : 'text-slate-300 group-focus-within:text-primary-500'}`} />
                      <input 
                        required name="mobile" value={formData.mobile} onChange={handleInputChange}
                        className={getInputClass(!!errors.mobile)}
                        placeholder="+27"
                      />
                    </div>
                    {errors.mobile && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.mobile}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.dob ? 'text-red-500' : 'text-slate-400'}`}>Date of Birth (DD-MM-YYYY)</label>
                    <div className="relative">
                      <input 
                        readOnly
                        type="text" 
                        name="dob" 
                        value={formData.dob} 
                        onClick={() => setShowDatePicker(true)}
                        className={`${getSimpleInputClass(!!errors.dob)} cursor-pointer`}
                        placeholder="Select Date of Birth"
                      />
                       {showDatePicker && (
                          <div className="absolute top-full left-0 z-50 mt-1">
                            <DatePicker 
                                value={formData.dob} 
                                onChange={(date) => {
                                    setFormData(prev => ({ ...prev, dob: date }));
                                    setErrors(prev => { const n = {...prev}; delete n.dob; return n; });
                                    setShowDatePicker(false);
                                }} 
                                onClose={() => setShowDatePicker(false)} 
                            />
                          </div>
                       )}
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                         {calculateAge(formData.dob) !== null && (
                            <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded border border-primary-100 whitespace-nowrap">
                                {calculateAge(formData.dob)} yrs
                            </span>
                         )}
                         <Calendar size={16} className={errors.dob ? 'text-red-500' : 'text-slate-400'} />
                      </div>
                    </div>
                    {errors.dob && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.dob}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Province</label>
                    <select 
                       name="province" value={formData.province} onChange={handleInputChange}
                       className={getSimpleInputClass(false)} // Province usually has a default
                    >
                      {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.city ? 'text-red-500' : 'text-slate-400'}`}>City / Town</label>
                    <div className="relative group">
                      <MapPin size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.city ? 'text-red-500' : 'text-slate-300 group-focus-within:text-primary-500'}`} />
                      <input 
                        required name="city" value={formData.city} onChange={handleInputChange}
                        className={getInputClass(!!errors.city)}
                        placeholder="Enter city name"
                      />
                    </div>
                    {errors.city && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.city}</p>}
                  </div>
                </div>

                {/* Profile Creation Logic */}
                {!isLoggedIn && (
                   <div className="pt-8 border-t border-slate-100">
                      <div className={`p-6 rounded-2xl border transition-all ${formData.createProfile ? 'bg-primary-50/50 border-primary-200 ring-4 ring-primary-500/5' : 'bg-slate-50 border-slate-200'}`}>
                         <label className="flex items-start gap-3 cursor-pointer">
                            <input 
                              type="checkbox" name="createProfile" checked={formData.createProfile} onChange={handleInputChange}
                              className="mt-1 w-5 h-5 text-primary-600 rounded-lg focus:ring-primary-500 border-slate-300 transition-all" 
                            />
                            <div className="flex-1">
                              <span className="font-bold text-slate-900 block text-sm">Create my EventScale profile</span>
                              <span className="text-xs text-slate-500">Securely save your details to register for events with one click in the future.</span>
                            </div>
                         </label>

                         {formData.createProfile && (
                            <div className="mt-6 space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
                               <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.password ? 'text-red-500' : 'text-slate-400'}`}>Create Profile Password</label>
                               <div className="relative group">
                                  <Lock size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.password ? 'text-red-500' : 'text-slate-300 group-focus-within:text-primary-500'}`} />
                                  <input 
                                    required type="password" name="password" value={formData.password} onChange={handleInputChange}
                                    className={getInputClass(!!errors.password)}
                                    placeholder="Choose a secure password"
                                  />
                               </div>
                               {errors.password && <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1"><AlertCircle size={10} /> {errors.password}</p>}
                               <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-2">
                                  <ShieldCheck size={12} className="text-emerald-500" /> 
                                  Passwords are encrypted and never shared.
                               </p>
                            </div>
                         )}
                      </div>
                   </div>
                )}

                {/* Voucher Code Input */}
                <div className="pt-4 border-t border-slate-100">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Voucher Code</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                type="text" 
                                value={voucherCode}
                                onChange={(e) => setVoucherCode(e.target.value)}
                                disabled={!!appliedVoucher}
                                placeholder="Enter VIP or Discount Code"
                                className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-4 outline-none transition-all text-sm uppercase tracking-wide
                                    ${appliedVoucher ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'border-slate-200 focus:ring-primary-500/10 focus:border-primary-500'}
                                `}
                            />
                        </div>
                        {appliedVoucher ? (
                            <button 
                                type="button"
                                onClick={handleRemoveVoucher}
                                className="px-4 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 rounded-xl font-bold text-sm transition-colors border border-slate-200"
                            >
                                <X size={18} />
                            </button>
                        ) : (
                            <button 
                                type="button"
                                onClick={handleApplyVoucher}
                                disabled={!voucherCode}
                                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Apply
                            </button>
                        )}
                    </div>
                    {appliedVoucher && (
                        <p className="text-xs text-emerald-600 font-bold mt-2 flex items-center gap-1">
                            <CheckCircle size={12} /> Code applied: {appliedVoucher.type === 'percentage' ? `${appliedVoucher.value}% Off` : `R${appliedVoucher.value} Off`}
                        </p>
                    )}
                </div>

                <button 
                   type="submit" 
                   disabled={isSubmitting}
                   className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold text-lg hover:bg-primary-700 active:scale-[0.98] transition-all shadow-xl shadow-primary-500/20 flex items-center justify-center gap-3 disabled:opacity-70"
                >
                   {isSubmitting ? (
                     <>
                       <span className="animate-spin h-6 w-6 border-3 border-white border-t-transparent rounded-full"></span>
                       <span>Processing...</span>
                     </>
                   ) : (
                     <>Confirm Registration <ArrowRight size={20} /></>
                   )}
                </button>
              </form>
          )}

          {/* Survey Logic Remains Unchanged */}
          {step === 'survey' && (
              <form onSubmit={handleSurveySubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8 animate-in slide-in-from-right duration-300">
                  <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                          <ListCheck size={24} />
                      </div>
                      <div>
                          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">One Last Step...</h2>
                          <p className="text-slate-500 text-sm">Please answer these quick questions to complete your registration.</p>
                      </div>
                  </div>

                  <div className="space-y-6">
                      {selectedEvent?.surveyConfig?.map(field => {
                          const hasError = !!surveyErrors[field.id];
                          
                          return (
                          <div key={field.id} className="space-y-2">
                              {field.type === 'header' ? (
                                  <h3 className="font-bold text-lg text-slate-800 border-b border-slate-100 pb-2 mt-4">{field.label}</h3>
                              ) : (
                                  <>
                                      <label className={`text-xs font-bold uppercase tracking-widest ${hasError ? 'text-red-600' : 'text-slate-600'}`}>
                                          {field.label} {field.required && <span className="text-red-500">*</span>}
                                      </label>
                                      {field.type === 'select' ? (
                                          <select 
                                            value={surveyAnswers[field.id] || ''}
                                            onChange={(e) => handleSurveyChange(field.id, e.target.value)}
                                            className={getSimpleInputClass(hasError)}
                                          >
                                              <option value="">{field.placeholder || 'Select an option'}</option>
                                              {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                          </select>
                                      ) : field.type === 'checkbox' ? (
                                          <label className={`flex items-center gap-3 cursor-pointer p-3 border rounded-xl transition-colors ${hasError ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                                              <input 
                                                type="checkbox" 
                                                checked={surveyAnswers[field.id] || false}
                                                onChange={(e) => handleSurveyChange(field.id, e.target.checked)}
                                                className={`w-5 h-5 rounded border-slate-300 focus:ring-primary-500 ${hasError ? 'text-red-600 focus:ring-red-500' : 'text-primary-600'}`}
                                              />
                                              <span className={`text-sm ${hasError ? 'text-red-900' : 'text-slate-700'}`}>{field.placeholder || field.label}</span>
                                          </label>
                                      ) : field.type === 'textarea' ? (
                                          <textarea 
                                              value={surveyAnswers[field.id] || ''}
                                              onChange={(e) => handleSurveyChange(field.id, e.target.value)}
                                              className={`${getSimpleInputClass(hasError)} min-h-[100px]`}
                                              placeholder={field.placeholder}
                                          ></textarea>
                                      ) : (
                                          <div className="relative">
                                            <input 
                                              type={field.type} 
                                              value={surveyAnswers[field.id] || ''}
                                              onChange={(e) => handleSurveyChange(field.id, e.target.value)}
                                              className={getSimpleInputClass(hasError)}
                                              placeholder={field.placeholder}
                                            />
                                            {hasError && (
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                                                    <AlertCircle size={18} />
                                                </div>
                                            )}
                                          </div>
                                      )}
                                      {hasError && (
                                          <p className="text-red-600 text-xs font-bold mt-1 flex items-center gap-1 animate-in slide-in-from-top-1">
                                              <AlertCircle size={12} /> {surveyErrors[field.id]}
                                          </p>
                                      )}
                                  </>
                              )}
                          </div>
                      )})}
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-slate-100">
                      <button 
                          type="button"
                          onClick={() => setStep('success')} // Skip Survey
                          className="flex-1 py-3 bg-white border border-slate-200 text-slate-500 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
                      >
                          Skip Survey
                      </button>
                      <button 
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-[2] py-3 bg-primary-600 text-white rounded-xl font-bold text-sm hover:bg-primary-700 active:scale-[0.98] transition-all shadow-lg shadow-primary-500/20 disabled:opacity-70 flex items-center justify-center gap-2"
                      >
                          {isSubmitting ? 'Submitting...' : 'Complete Registration'} <CheckCircle size={16} />
                      </button>
                  </div>
              </form>
          )}
        </div>
      </div>
    </div>
  );
};
