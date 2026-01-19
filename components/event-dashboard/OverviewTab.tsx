
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { Filter, ChevronLeft, ChevronRight, ChevronDown, Eye, UserPlus, Users } from 'lucide-react';
import { Event, Attendee } from '../../types';

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 text-white p-3 rounded-lg text-sm shadow-xl border border-slate-700">
        <p className="font-medium text-slate-300 text-xs mb-1">{payload[0].payload.tooltipLabel || label}</p>
        <p className="font-bold text-xl">{payload[0].value.toLocaleString()}</p>
        <p className="text-xs text-slate-400 capitalize">{payload[0].name}</p>
      </div>
    );
  }
  return null;
};

// Date Picker Component
const DatePicker = ({ value, onChange, onClose }: { value: string, onChange: (date: string) => void, onClose: () => void }) => {
  const parseDate = (val: string) => {
    if (!val) return new Date();
    const parts = val.split('-');
    if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
       const d = parseInt(parts[0], 10);
       const m = parseInt(parts[1], 10) - 1;
       const y = parseInt(parts[2], 10);
       const date = new Date(y, m, d);
       if (!isNaN(date.getTime())) return date;
    }
    const date = new Date(val);
    return isNaN(date.getTime()) ? new Date() : date;
  };

  const [currentDate, setCurrentDate] = useState(parseDate(value));
  const [view, setView] = useState<'days' | 'years'>('days');
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: 20}, (_, i) => currentYear - i);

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

  const changeMonth = (increment: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1));
  };

  useEffect(() => {
    if (view === 'years') {
      const el = document.getElementById(`year-${currentDate.getFullYear()}`);
      if (el) el.scrollIntoView({ block: 'center' });
    }
  }, [view, currentDate]);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-transparent" onClick={onClose}></div>
      <div className="absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 w-[400px] animate-in fade-in zoom-in-95 duration-200 right-0 z-50">
        <div className="flex justify-between items-center mb-6">
          {view === 'days' && (
             <button onClick={(e) => {e.preventDefault(); changeMonth(-1)}} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-primary-600 transition-colors"><ChevronLeft size={24}/></button>
          )}
          
          <button 
            onClick={(e) => {e.preventDefault(); setView(view === 'days' ? 'years' : 'days')}}
            className="flex-1 mx-2 font-bold text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-2 text-lg border border-transparent hover:border-slate-100"
          >
            {view === 'days' ? (
                <>
                   {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                   <ChevronDown size={20} className="text-slate-400" />
                </>
            ) : (
                <>Select Year</>
            )}
          </button>

          {view === 'days' && (
             <button onClick={(e) => {e.preventDefault(); changeMonth(1)}} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-primary-600 transition-colors"><ChevronRight size={24}/></button>
          )}
        </div>

        {view === 'days' ? (
          <>
            <div className="grid grid-cols-7 mb-3">
              {days.map(d => <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider py-1">{d.slice(0,3)}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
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
                    className={`h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold transition-all
                      ${isSel 
                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 scale-105' 
                        : isToday 
                            ? 'bg-primary-50 text-primary-600 border border-primary-200' 
                            : 'text-slate-700 hover:bg-slate-100'}
                    `}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div className="h-80 overflow-y-auto grid grid-cols-4 gap-3 pr-2 custom-scrollbar p-1">
            {years.map(year => (
              <button
                key={year}
                id={`year-${year}`}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentDate(new Date(year, currentDate.getMonth(), 1));
                  setView('days');
                }}
                className={`py-3 rounded-xl text-base font-semibold transition-all border
                  ${currentDate.getFullYear() === year 
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md transform scale-105' 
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

interface OverviewTabProps {
  event: Event;
  attendees: Attendee[];
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ event, attendees }) => {
  const [chartMetric, setChartMetric] = useState<'registrations' | 'attendance'>('registrations');
  const [chartData, setChartData] = useState<any[]>([]);

  // Filter state for Registrations
  const [dateRange, setDateRange] = useState('30');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [activeDatePicker, setActiveDatePicker] = useState<'start' | 'end' | null>(null);

  // Generate mock data based on selected metric
  useEffect(() => {
    const generateData = () => {
      const data: any[] = [];
      
      if (chartMetric === 'registrations') {
          let days = 30;
          
          if (dateRange !== 'custom') {
            days = parseInt(dateRange);
          } else if (customStart && customEnd) {
             const start = new Date(customStart.split('-').reverse().join('-'));
             const end = new Date(customEnd.split('-').reverse().join('-'));
             if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                const diffTime = Math.abs(end.getTime() - start.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                days = diffDays > 0 ? diffDays : 30;
             }
          }

          // Generate days of registration history leading up to today
          const today = new Date();
          for (let i = days - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            
            // Random realistic data
            const base = 5;
            const random = Math.floor(Math.random() * 20);
            
            data.push({
              name: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              tooltipLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
              value: base + random,
              type: 'Registrations'
            });
          }
      } else {
          // Generate attendance for the event duration
          const startDate = new Date(event.date);
          let duration = 1;

          if (event.isMultiDay && event.endDate) {
              const endDate = new Date(event.endDate);
              const diffTime = endDate.getTime() - startDate.getTime();
              // Calculate difference in days (add 1 for inclusive count)
              const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
              duration = days > 0 ? days : 1;
          }

          for (let i = 0; i < duration; i++) {
              const d = new Date(startDate);
              d.setDate(d.getDate() + i);
              
              // Mock attendance values logic
              let value;
              if (duration === 1) {
                  // Single day: Attendance is typically a high % of registrations
                  value = Math.floor(event.registrations * (0.8 + Math.random() * 0.15));
              } else {
                  // Multi day: Varies by day, higher at start usually
                  const dailyFactor = Math.max(0.3, 0.7 - (i * 0.1)); 
                  value = Math.floor(event.registrations * (dailyFactor + Math.random() * 0.1));
              }
              const safeValue = Math.max(0, value);

              data.push({
                  name: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  tooltipLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }),
                  value: safeValue,
                  type: 'Attendees'
              });
          }
      }
      return data;
    };

    setChartData(generateData());
  }, [chartMetric, event, dateRange, customStart, customEnd]);

  const checkedInCount = attendees.filter(a => a.checkedIn).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2">
      
      {/* 1. Event Views Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 group hover:border-blue-300 transition-colors">
         <div className="flex justify-between items-start mb-4">
             <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Eye size={20} />
             </div>
             <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">Total</span>
         </div>
         <p className="text-sm font-bold text-slate-500 uppercase">Event Views</p>
         <p className="text-3xl font-bold text-slate-900 mt-1">{event.views.toLocaleString()}</p>
         <div className="mt-4 text-xs text-slate-500 flex items-center gap-1">
             <span className="text-emerald-600 font-bold">12%</span> vs last month
         </div>
      </div>

      {/* 2. Registrations Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 group hover:border-purple-300 transition-colors">
         <div className="flex justify-between items-start mb-4">
             <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <UserPlus size={20} />
             </div>
             <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
                {event.capacity > 0 ? `${Math.round((event.registrations / event.capacity) * 100)}% Full` : 'Open'}
             </span>
         </div>
         <p className="text-sm font-bold text-slate-500 uppercase">Total Registrations</p>
         <div className="flex items-baseline gap-2 mt-1">
            <p className="text-3xl font-bold text-slate-900">{event.registrations.toLocaleString()}</p>
            <p className="text-sm text-slate-400 font-medium">/ {event.capacity || '∞'}</p>
         </div>
         <div className="w-full bg-slate-100 rounded-full h-1.5 mt-4 overflow-hidden">
            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (event.registrations / (event.capacity || 1)) * 100)}%` }}></div>
         </div>
      </div>

      {/* 3. Attendance Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 group hover:border-emerald-300 transition-colors">
         <div className="flex justify-between items-start mb-4">
             <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Users size={20} />
             </div>
             <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
                Live
             </span>
         </div>
         <p className="text-sm font-bold text-slate-500 uppercase">Total Attendance</p>
         <div className="flex items-baseline gap-2 mt-1">
            <p className="text-3xl font-bold text-emerald-600">{checkedInCount}</p>
            <p className="text-sm text-slate-400 font-medium">checked in</p>
         </div>
         <p className="text-xs text-slate-400 mt-4">
             {attendees.length > 0 
                ? `${Math.round((checkedInCount / attendees.length) * 100)}% turnover rate` 
                : 'No registrations yet'}
         </p>
      </div>
      
      {/* Chart Section */}
      <div className="md:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-h-[400px]">
         <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
             <div>
                 <h4 className="font-bold text-slate-900 text-lg">Event Activity</h4>
                 <p className="text-sm text-slate-500">
                    {chartMetric === 'registrations' 
                        ? 'Monitor daily registrations over time.' 
                        : 'Monitor daily onsite attendance numbers.'}
                 </p>
             </div>
             
             <div className="flex flex-col sm:flex-row gap-3">
                 {/* Toggle Buttons - Display for ALL events */}
                 <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-auto">
                     <button 
                        onClick={() => setChartMetric('registrations')}
                        className={`px-4 py-2 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${chartMetric === 'registrations' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >
                        <UserPlus size={14} /> Daily Registrations
                     </button>
                     <button 
                        onClick={() => setChartMetric('attendance')}
                        className={`px-4 py-2 text-xs font-bold rounded-md transition-all flex items-center gap-2 ${chartMetric === 'attendance' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >
                        <Users size={14} /> Attendance per Day
                     </button>
                 </div>

                 {/* Filters - Only show for registrations */}
                 {chartMetric === 'registrations' && (
                     <div className="flex gap-2 items-center animate-in fade-in slide-in-from-right-4">
                        {dateRange === 'custom' && (
                            <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                                <div className="relative">
                                    <button 
                                        onClick={() => setActiveDatePicker(activeDatePicker === 'start' ? null : 'start')}
                                        className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded text-xs font-medium text-slate-600 min-w-[90px] text-left"
                                    >
                                        {customStart || 'Start'}
                                    </button>
                                    {activeDatePicker === 'start' && (
                                        <div className="absolute top-full right-0 mt-2 z-50">
                                            <DatePicker value={customStart} onChange={(d) => { setCustomStart(d); setActiveDatePicker(null); }} onClose={() => setActiveDatePicker(null)} />
                                        </div>
                                    )}
                                </div>
                                <span className="text-slate-300">-</span>
                                <div className="relative">
                                    <button 
                                        onClick={() => setActiveDatePicker(activeDatePicker === 'end' ? null : 'end')}
                                        className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded text-xs font-medium text-slate-600 min-w-[90px] text-left"
                                    >
                                        {customEnd || 'End'}
                                    </button>
                                    {activeDatePicker === 'end' && (
                                        <div className="absolute top-full right-0 mt-2 z-50">
                                            <DatePicker value={customEnd} onChange={(d) => { setCustomEnd(d); setActiveDatePicker(null); }} onClose={() => setActiveDatePicker(null)} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="relative">
                            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select 
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value)}
                                className="pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none appearance-none cursor-pointer hover:bg-slate-100 transition-colors uppercase tracking-wide"
                            >
                                <option value="90">90 Days</option>
                                <option value="60">60 Days</option>
                                <option value="30">30 Days</option>
                                <option value="15">15 Days</option>
                                <option value="7">7 Days</option>
                                <option value="custom">Custom</option>
                            </select>
                        </div>
                     </div>
                 )}
             </div>
         </div>

         <div className="h-72 w-full">
           <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'registrations' ? (
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 11}}
                        minTickGap={30}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 11}}
                      />
                      <Tooltip 
                        content={<CustomTooltip />} 
                        cursor={{fill: '#f1f5f9'}} 
                      />
                      <Bar 
                        dataKey="value" 
                        fill="#2778BA" 
                        radius={[4, 4, 0, 0]} 
                        barSize={dateRange === '90' || dateRange === '60' ? 8 : 20}
                        name="Registrations"
                      />
                  </BarChart>
              ) : (
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 11}}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 11}}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{fill: '#ecfdf5'}} />
                      <Bar 
                        dataKey="value" 
                        fill="#10b981" 
                        radius={[6, 6, 0, 0]} 
                        barSize={40}
                        name="Attendees"
                      />
                  </BarChart>
              )}
           </ResponsiveContainer>
         </div>
      </div>
   </div>
  );
};
