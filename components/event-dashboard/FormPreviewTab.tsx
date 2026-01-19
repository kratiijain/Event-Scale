
import React, { useState } from 'react';
import { Eye, Code, Copy, Check, Info, AlertCircle } from 'lucide-react';
import { Event, FormField } from '../../types';

interface FormPreviewTabProps {
  event: Event;
  formConfig: FormField[];
}

export const FormPreviewTab: React.FC<FormPreviewTabProps> = ({ event, formConfig }) => {
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);

  const handlePreviewChange = (id: string, value: string) => {
      setPreviewValues(prev => ({ ...prev, [id]: value }));
      // Clear error on change
      if (errors[id]) {
          setErrors(prev => {
              const newErrors = { ...prev };
              delete newErrors[id];
              return newErrors;
          });
      }
  };

  const calculateAge = (dateString: string) => {
      if (!dateString) return null;
      const today = new Date();
      const birthDate = new Date(dateString);
      if (isNaN(birthDate.getTime())) return null;
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      return age;
  };

  const handleCopyEmbed = () => {
    const code = `<iframe \n  src="https://eventscale.saas/register/${event.id}" \n  width="100%" \n  height="800" \n  frameborder="0" \n  style="border:0; width:100%; min-height:600px;" \n  title="${event.title}">\n</iframe>`;
    navigator.clipboard.writeText(code);
    setEmbedCopied(true);
    setTimeout(() => setEmbedCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const newErrors: Record<string, string> = {};
      
      formConfig.forEach(field => {
          if (field.type !== 'header' && field.required) {
              const value = previewValues[field.id];
              // Simple validation for preview
              if (!value || value.toString().trim() === '') {
                  newErrors[field.id] = 'This field is required';
              }
          }
      });

      if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          return;
      }

      alert("Form is valid! (This is a preview, no data was submitted)");
  };

  const getInputClass = (hasError: boolean) => `w-full px-3 py-2 border rounded-lg text-sm outline-none transition-all ${hasError ? 'border-red-500 bg-red-50 text-red-900 focus:border-red-500 focus:ring-2 focus:ring-red-200 placeholder-red-300' : 'border-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white'}`;

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-in fade-in">
        {/* Action Bar */}
        <div className="flex justify-end">
            <button 
                onClick={() => setShowEmbedModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
            >
                <Code size={16} /> Get Embed Code
            </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-slate-900">{event.title}</h2>
                <p className="text-slate-500">Registration Form Preview</p>
            </div>
            
            <form className="space-y-6" onSubmit={handleSubmit}>
                {formConfig.map(field => {
                    const hasError = !!errors[field.id];
                    
                    return (
                        <div key={field.id} className="space-y-1.5">
                            {field.type === 'header' ? (
                                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mt-6">{field.label}</h3>
                            ) : (
                                <>
                                    <label className={`text-sm font-bold ${hasError ? 'text-red-600' : 'text-slate-700'}`}>
                                        {field.label} {field.required && <span className="text-red-500">*</span>}
                                    </label>
                                    
                                    {/* Dropdown / Province Handling */}
                                    {field.type === 'select' || field.type === 'province' ? (
                                        <select 
                                            className={getInputClass(hasError)}
                                            value={previewValues[field.id] || ''}
                                            onChange={(e) => handlePreviewChange(field.id, e.target.value)}
                                        >
                                            <option value="">{field.placeholder || 'Select an option'}</option>
                                            {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    
                                    /* Text Area Handling */
                                    ) : field.type === 'textarea' ? (
                                        <textarea 
                                            className={getInputClass(hasError)}
                                            placeholder={field.placeholder} 
                                            rows={3} 
                                            value={previewValues[field.id] || ''}
                                            onChange={(e) => handlePreviewChange(field.id, e.target.value)}
                                        />
                                    
                                    /* Checkbox Handling */
                                    ) : field.type === 'checkbox' ? (
                                        <div className={`space-y-2 p-3 rounded-lg border ${hasError ? 'border-red-200 bg-red-50' : 'border-transparent'}`}>
                                            {field.options && field.options.length > 0 ? (
                                                field.options.map((opt, idx) => (
                                                    <label key={idx} className="flex items-center gap-2 cursor-pointer">
                                                        <input 
                                                            type="checkbox" 
                                                            className={`rounded border-slate-300 focus:ring-primary-500 ${hasError ? 'text-red-600' : 'text-primary-600'}`} 
                                                            onChange={(e) => {
                                                                // Simple mock handling for preview: just set value if any checked
                                                                handlePreviewChange(field.id, e.target.checked ? 'checked' : '');
                                                            }}
                                                        />
                                                        <span className={`text-sm ${hasError ? 'text-red-800' : 'text-slate-700'}`}>{opt}</span>
                                                    </label>
                                                ))
                                            ) : (
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input 
                                                        type="checkbox" 
                                                        className={`rounded border-slate-300 focus:ring-primary-500 ${hasError ? 'text-red-600' : 'text-primary-600'}`} 
                                                        onChange={(e) => handlePreviewChange(field.id, e.target.checked ? 'true' : '')}
                                                    />
                                                    <span className={`text-sm ${hasError ? 'text-red-800' : 'text-slate-700'}`}>{field.placeholder || field.label}</span>
                                                </label>
                                            )}
                                        </div>
                                    
                                    /* Phone Handling (Masking Preview) */
                                    ) : field.type === 'phone' ? (
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">+27</span>
                                            <input 
                                                type="tel"
                                                className={`w-full pl-10 pr-3 py-2 border rounded-lg text-sm outline-none transition-all ${hasError ? 'border-red-500 bg-red-50 text-red-900 focus:border-red-500 focus:ring-2 focus:ring-red-200 placeholder-red-300' : 'border-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500'}`}
                                                placeholder={field.placeholder} 
                                                value={previewValues[field.id] || ''}
                                                onChange={(e) => handlePreviewChange(field.id, e.target.value)}
                                            />
                                        </div>

                                    /* Date Handling with Age Calculation */
                                    ) : field.type === 'date' ? (
                                        <div className="relative">
                                            <input 
                                                type="date" 
                                                className={getInputClass(hasError)}
                                                placeholder={field.placeholder} 
                                                value={previewValues[field.id] || ''}
                                                onChange={(e) => handlePreviewChange(field.id, e.target.value)}
                                            />
                                            {/* Show Age Badge if it's DOB */}
                                            {(field.systemKey === 'dob' || field.label.toLowerCase().includes('birth')) && previewValues[field.id] && (
                                                <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded border border-primary-100 whitespace-nowrap shadow-sm">
                                                        {calculateAge(previewValues[field.id])} yrs
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                    /* Default Input Handling */
                                    ) : (
                                        <input 
                                            type={field.type} 
                                            className={getInputClass(hasError)}
                                            placeholder={field.placeholder} 
                                            value={previewValues[field.id] || ''}
                                            onChange={(e) => handlePreviewChange(field.id, e.target.value)}
                                        />
                                    )}

                                    {/* Error Message */}
                                    {hasError && (
                                        <p className="text-red-500 text-xs font-medium mt-1 flex items-center gap-1 animate-in slide-in-from-top-1">
                                            <AlertCircle size={12} /> {errors[field.id]}
                                        </p>
                                    )}

                                    {field.helpText && !hasError && <p className="text-xs text-slate-500">{field.helpText}</p>}
                                </>
                            )}
                        </div>
                    );
                })}
                <div className="pt-6">
                    <button 
                        type="submit"
                        className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/20 active:scale-95"
                    >
                        Complete Registration
                    </button>
                </div>
            </form>
        </div>

        {/* Embed Code Modal */}
        {showEmbedModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg m-4 flex flex-col animate-in zoom-in-95">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Code size={20} className="text-primary-600"/> Embed Form
                        </h3>
                        <button onClick={() => setShowEmbedModal(false)} className="text-slate-400 hover:text-slate-600"><div className="w-5 h-5 flex items-center justify-center font-bold text-lg">&times;</div></button>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        <p className="text-sm text-slate-500">
                            Copy the code below and paste it into your WordPress site (using a Custom HTML block) or any other website to embed this registration form.
                        </p>
                        
                        <div className="relative">
                            <textarea 
                                readOnly
                                className="w-full h-32 p-4 bg-slate-900 text-slate-300 font-mono text-xs rounded-xl border border-slate-700 focus:outline-none resize-none"
                                value={`<iframe \n  src="https://eventscale.saas/register/${event.id}" \n  width="100%" \n  height="800" \n  frameborder="0" \n  style="border:0; width:100%; min-height:600px;" \n  title="${event.title}">\n</iframe>`}
                            />
                            <button 
                                onClick={handleCopyEmbed}
                                className="absolute top-2 right-2 p-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                                title="Copy to Clipboard"
                            >
                                {embedCopied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                            </button>
                        </div>

                        <div className="bg-blue-50 p-3 rounded-lg flex gap-3 border border-blue-100">
                            <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
                            <div className="text-xs text-blue-800">
                                <strong>Tip:</strong> The form is fully responsive. On WordPress, use the "Custom HTML" block to insert this iframe.
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50 rounded-b-2xl">
                        <button onClick={() => setShowEmbedModal(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 transition-colors">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
    