
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend 
} from 'recharts';
import { Users, DollarSign, Calendar, CreditCard, TrendingUp, Activity, Filter, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { OrganiserStats, AnalyticsDataPoint } from '../types';

interface DashboardProps {
  stats: OrganiserStats | null;
  regData: AnalyticsDataPoint[];
  ticketData: AnalyticsDataPoint[];
  loading: boolean;
}

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 text-white p-3 rounded-lg text-sm shadow-xl border border-slate-700">
        <p className="font-medium text-slate-300 text-xs mb-1">{payload[0].payload.tooltipLabel}</p>
        <p className="font-bold text-xl">{payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

// Improved Date Picker Component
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
  const years = Array.from({length: 120}, (_, i) => currentYear + 5 - i); 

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

  // Auto-scroll to year
  useEffect(() => {
    if (view === 'years') {
      const el = document.getElementById(`year-${currentDate.getFullYear()}`);
      if (el) el.scrollIntoView({ block: 'center' });
    }
  }, [view, currentDate]);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-transparent" onClick={onClose}></div>
      <div className="absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 w-[400px] animate-in fade-in zoom-in-95 duration-200 left-0 md:right-0 md:left-auto">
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

export const Dashboard: React.FC<DashboardProps> = ({ stats, regData, ticketData, loading }) => {
  const [dateRange, setDateRange] = useState('30');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [activeDatePicker, setActiveDatePicker] = useState<'start' | 'end' | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);

  // Generate mock data based on selected range
  useEffect(() => {
    const generateData = (days: number) => {
      const data: any[] = [];
      const today = new Date();
      
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        
        // Generate random realistic looking data
        const base = 10;
        const random = Math.floor(Math.random() * 40);
        
        data.push({
          name: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          tooltipLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
          value: base + random
        });
      }
      return data;
    };

    const parseCustomDate = (dateStr: string) => {
        if (!dateStr) return null;
        if (dateStr.includes('-')) {
            const parts = dateStr.split('-');
            // Check if DD-MM-YYYY
            if (parts[0].length === 2 && parts[2].length === 4) {
                return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
            }
            return new Date(dateStr);
        }
        return null;
    };

    if (dateRange !== 'custom') {
      const days = parseInt(dateRange);
      setTrendData(generateData(days));
    } else if (customStart && customEnd) {
      const start = parseCustomDate(customStart);
      const end = parseCustomDate(customEnd);
      if (start && end) {
          const diffTime = Math.abs(end.getTime() - start.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
          setTrendData(generateData(diffDays > 0 ? diffDays : 30));
      }
    } else {
      // Default view for custom if dates not picked yet
      setTrendData(generateData(30)); 
    }
  }, [dateRange, customStart, customEnd]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat Card 1 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Revenue</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">R {stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-emerald-600">
            <TrendingUp size={16} className="mr-1" />
            <span className="font-medium">+12.5%</span>
            <span className="text-slate-500 ml-1">vs last month</span>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Active Registrations</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">{stats.totalRegistrations}</h3>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-slate-500">
             <span className="text-slate-900 font-medium">100%</span>
             <span className="ml-1">paid conversion</span>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Credit Balance</p>
              <h3 className={`text-2xl font-bold mt-2 ${stats.creditBalance < 20 ? 'text-red-600' : 'text-slate-900'}`}>
                {stats.creditBalance}
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${stats.creditBalance < 20 ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'}`}>
              <CreditCard size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {stats.creditBalance < 20 ? (
               <span className="text-red-600 font-medium">Low balance warning</span>
            ) : (
               <span className="text-slate-500">Credits never expire</span>
            )}
          </div>
        </div>

        {/* Stat Card 4 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Events</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">{stats.totalEvents}</h3>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <Calendar size={20} />
            </div>
          </div>
           <div className="mt-4 flex items-center text-sm text-slate-500">
             <Activity size={16} className="mr-1 text-purple-500" />
             <span className="font-medium">Active now</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
             <h4 className="text-lg font-semibold text-slate-900">Registration Trend</h4>
             <div className="flex flex-col sm:flex-row gap-2">
               {dateRange === 'custom' && (
                 <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                    <div className="relative">
                        <button 
                            onClick={() => setActiveDatePicker(activeDatePicker === 'start' ? null : 'start')}
                            className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded text-xs font-medium text-slate-600 min-w-[100px] text-left"
                        >
                            {customStart || 'Start Date'}
                        </button>
                        {activeDatePicker === 'start' && (
                            <div className="absolute top-full left-0 mt-2 z-50">
                                <DatePicker value={customStart} onChange={(d) => { setCustomStart(d); setActiveDatePicker(null); }} onClose={() => setActiveDatePicker(null)} />
                            </div>
                        )}
                    </div>
                    <span className="text-slate-400">-</span>
                    <div className="relative">
                        <button 
                            onClick={() => setActiveDatePicker(activeDatePicker === 'end' ? null : 'end')}
                            className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded text-xs font-medium text-slate-600 min-w-[100px] text-left"
                        >
                            {customEnd || 'End Date'}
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
                   <option value="custom">Custom Range</option>
                 </select>
               </div>
             </div>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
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
                  cursor={{fill: '#f8fafc'}}
                />
                <Bar 
                  dataKey="value" 
                  fill="#2778BA" 
                  radius={[4, 4, 0, 0]} 
                  barSize={dateRange === '90' || dateRange === '60' ? 8 : 20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
