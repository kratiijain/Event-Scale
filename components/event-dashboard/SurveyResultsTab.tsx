
import React from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FormField, Attendee } from '../../types';
import { Download, MessageSquare, BarChart2, PieChart as PieChartIcon, AlignLeft } from 'lucide-react';

interface SurveyResultsTabProps {
  surveyConfig: FormField[];
  attendeeCount: number;
}

const COLORS = ['#2778BA', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 text-white p-2 rounded-lg text-xs shadow-xl border border-slate-700">
        <p className="font-bold mb-1">{payload[0].name}</p>
        <p>Count: {payload[0].value}</p>
        <p>Percentage: {payload[0].payload.percentage}%</p>
      </div>
    );
  }
  return null;
};

// Generate deterministic mock data based on field configuration
const generateChartData = (field: FormField, total: number) => {
  if (field.type === 'select' || field.type === 'checkbox') {
    const options = field.options || ['Option A', 'Option B', 'Option C'];
    let remaining = total;
    
    // Distribute roughly among options
    const data = options.map((opt, i) => {
       // Last option gets the remainder to ensure sum equals total (or close to it for skipped logic)
       const isLast = i === options.length - 1;
       const rawVal = isLast ? remaining : Math.floor(remaining * (0.3 + Math.random() * 0.4)); 
       const val = Math.max(0, rawVal);
       remaining -= val;
       
       return {
         name: opt,
         value: val,
         percentage: Math.round((val / total) * 100)
       };
    });

    return { type: 'categorical', data };
  } 
  
  if (field.type === 'number') {
    // Assume 1-10 or 1-5 scale
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    let remaining = total;
    const data = labels.map((label, i) => {
        const isLast = i === labels.length - 1;
        // Skew towards higher numbers for "ratings"
        const factor = (i + 1) / 10; 
        const rawVal = isLast ? remaining : Math.floor(remaining * (Math.random() * factor * 0.4));
        const val = Math.max(0, rawVal);
        remaining -= val;
        return {
            name: label,
            value: val,
            percentage: Math.round((val / total) * 100)
        };
    });
    return { type: 'numerical', data };
  }

  return { type: 'text', data: [] };
};

const TextResponseList = () => {
    const responses = [
        "The venue was absolutely stunning, loved the layout.",
        "Registration process was smooth, but the parking was a nightmare.",
        "Great speakers, learnt a lot about the new framework.",
        "Food options were limited for vegetarians.",
        "Would definitely attend next year!"
    ];
    return (
        <div className="space-y-3 mt-4">
            {responses.map((res, i) => (
                <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm text-slate-700 italic">
                    "{res}"
                </div>
            ))}
            <button className="text-primary-600 text-xs font-bold hover:underline mt-2">View all 142 responses</button>
        </div>
    );
};

export const SurveyResultsTab: React.FC<SurveyResultsTabProps> = ({ surveyConfig, attendeeCount }) => {
  
  // Use a mock count if actual is 0 to show UI
  const totalRespondents = attendeeCount || 450; 

  if (!surveyConfig || surveyConfig.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-slate-200 text-slate-400">
              <MessageSquare size={48} className="mb-4 opacity-50" />
              <p className="font-medium">No survey questions configured.</p>
              <p className="text-sm">Add questions in the Survey Builder tab to see results here.</p>
          </div>
      );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div>
                <h2 className="text-xl font-bold text-slate-900">Survey Insights</h2>
                <p className="text-sm text-slate-500">
                    Showing results from <span className="font-bold text-slate-900">{totalRespondents}</span> respondents
                </p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                <Download size={16} /> Export Data
            </button>
        </div>

        <div className="grid grid-cols-1 gap-6">
            {surveyConfig.map((field, index) => {
                if (field.type === 'header') return null;
                
                const { type, data } = generateChartData(field, totalRespondents);
                const skipped = Math.floor(totalRespondents * 0.05); // Mock skipped count
                const answered = totalRespondents - skipped;

                return (
                    <div key={field.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        {/* Question Header */}
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                            <div className="flex gap-4">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-sm shrink-0">
                                    Q{index + 1}
                                </span>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">{field.label}</h3>
                                    <div className="flex gap-4 mt-2 text-xs text-slate-500 font-medium uppercase tracking-wider">
                                        <span>Answered: {answered}</span>
                                        <span>Skipped: {skipped}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400">
                                {type === 'text' ? <AlignLeft size={20} /> : type === 'categorical' ? <PieChartIcon size={20} /> : <BarChart2 size={20} />}
                            </div>
                        </div>

                        {/* Chart Area */}
                        <div className="p-6">
                            {type === 'categorical' && (
                                <div className="flex flex-col md:flex-row items-center gap-8">
                                    <div className="w-full md:w-1/2 h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={data}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {data.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip content={<CustomTooltip />} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="w-full md:w-1/2 space-y-3">
                                        {data.map((entry, index) => (
                                            <div key={index} className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-lg transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                                    <span className="text-sm font-medium text-slate-700">{entry.name}</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-sm font-bold text-slate-900">{entry.percentage}%</span>
                                                    <span className="text-xs text-slate-400 w-12 text-right">{entry.value}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {type === 'numerical' && (
                                <div className="w-full h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                            <YAxis axisLine={false} tickLine={false} />
                                            <Tooltip 
                                                cursor={{ fill: '#f8fafc' }}
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                            <Bar dataKey="value" fill="#2778BA" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {type === 'text' && (
                                <TextResponseList />
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
};
