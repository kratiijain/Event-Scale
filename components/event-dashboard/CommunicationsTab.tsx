
import React, { useState, useEffect } from 'react';
import { Mail, Clock, Save, Info, Check, AlertCircle } from 'lucide-react';
import { Event, EmailTemplate } from '../../types';

interface CommunicationsTabProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
}

export const CommunicationsTab: React.FC<CommunicationsTabProps> = ({ event, onUpdateEvent }) => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Define default templates if they don't exist
    const defaultTemplates: EmailTemplate[] = [
        {
            id: 'tpl_reg_success',
            trigger: 'registration_success',
            name: 'Registration Confirmation',
            subject: `Confirmation: ${event.title}`,
            body: `Hi {firstName},\n\nThank you for registering for ${event.title}. We have received your details.\n\nDate: ${event.date}\nLocation: ${event.location}\n\nSee you there!`,
            enabled: true
        },
        {
            id: 'tpl_reminder',
            trigger: 'event_reminder',
            name: '24h Reminder',
            subject: `Reminder: ${event.title} is tomorrow`,
            body: `Hi {firstName},\n\nWe are looking forward to seeing you tomorrow at ${event.title}.\n\nPlease have your ticket ready.\n\nRegards,\nThe Team`,
            enabled: false
        }
    ];

    if (event.emailTemplates && event.emailTemplates.length > 0) {
        // Merge defaults with existing to ensure all triggers are present
        const merged = defaultTemplates.map(def => {
            const existing = event.emailTemplates?.find(t => t.trigger === def.trigger);
            return existing || def;
        });
        setTemplates(merged);
    } else {
        setTemplates(defaultTemplates);
    }
  }, [event.id]); // Re-init only if event ID changes to prevent overwrite during edits

  const handleTemplateChange = (trigger: string, field: keyof EmailTemplate, value: any) => {
      setTemplates(prev => prev.map(t => t.trigger === trigger ? { ...t, [field]: value } : t));
  };

  const handleSave = () => {
      setIsSaving(true);
      setTimeout(() => {
          onUpdateEvent({
              ...event,
              emailTemplates: templates
          });
          setIsSaving(false);
      }, 800);
  };

  const EmailEditor = ({ trigger, icon: Icon, title, description }: { trigger: string, icon: any, title: string, description: string }) => {
      const template = templates.find(t => t.trigger === trigger);
      if (!template) return null;

      return (
          <div className={`border rounded-xl transition-all ${template.enabled ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
              <div className="p-5 flex items-start justify-between border-b border-slate-100">
                  <div className="flex gap-4">
                      <div className={`p-3 rounded-lg ${template.enabled ? 'bg-primary-50 text-primary-600' : 'bg-slate-200 text-slate-500'}`}>
                          <Icon size={24} />
                      </div>
                      <div>
                          <h3 className="font-bold text-slate-900">{title}</h3>
                          <p className="text-sm text-slate-500">{description}</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${template.enabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {template.enabled ? 'Active' : 'Disabled'}
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={template.enabled}
                            onChange={(e) => handleTemplateChange(trigger, 'enabled', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                      </label>
                  </div>
              </div>
              
              {template.enabled && (
                  <div className="p-6 space-y-4 animate-in fade-in slide-in-from-top-2">
                      <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">Subject Line</label>
                          <input 
                              value={template.subject}
                              onChange={(e) => handleTemplateChange(trigger, 'subject', e.target.value)}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                              placeholder="Email subject..."
                          />
                      </div>
                      <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">Email Body</label>
                          <textarea 
                              value={template.body}
                              onChange={(e) => handleTemplateChange(trigger, 'body', e.target.value)}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none min-h-[150px] font-mono"
                              placeholder="Enter email content..."
                          />
                          <p className="text-[10px] text-slate-400">
                              Supported variables: <code className="bg-slate-100 px-1 rounded">{'{firstName}'}</code>, <code className="bg-slate-100 px-1 rounded">{'{lastName}'}</code>, <code className="bg-slate-100 px-1 rounded">{'{eventName}'}</code>, <code className="bg-slate-100 px-1 rounded">{'{date}'}</code>, <code className="bg-slate-100 px-1 rounded">{'{location}'}</code>
                          </p>
                      </div>
                  </div>
              )}
          </div>
      );
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3 text-blue-900">
            <Info size={20} className="shrink-0 text-blue-600 mt-0.5" />
            <div className="text-sm">
                <p className="font-bold mb-1">Automated Communications</p>
                <p className="opacity-90">Configure automatic emails to keep your attendees informed. Use dynamic variables to personalize content.</p>
            </div>
        </div>

        {/* Editors */}
        <div className="space-y-6">
            <EmailEditor 
                trigger="registration_success" 
                icon={Mail} 
                title="Registration Autoresponder" 
                description="Sent immediately to the attendee after successful registration."
            />
            
            <EmailEditor 
                trigger="event_reminder" 
                icon={Clock} 
                title="Scheduled Reminder" 
                description="Sent automatically 24 hours before the event start time."
            />
        </div>

        {/* Save Bar */}
        <div className="sticky bottom-0 bg-white/90 backdrop-blur-sm p-4 border-t border-slate-200 flex justify-between items-center rounded-b-xl">
            <span className="text-xs text-slate-500 font-medium italic">
                Changes apply to future registrations immediately.
            </span>
            <button 
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg font-bold text-sm hover:bg-primary-700 transition-all shadow-md active:scale-95 flex items-center gap-2 disabled:opacity-70"
            >
                {isSaving ? (
                    <>
                        <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                        Saving...
                    </>
                ) : (
                    <>
                        <Save size={16} /> Save Configuration
                    </>
                )}
            </button>
        </div>
    </div>
  );
};
