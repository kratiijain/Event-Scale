
import React, { useState } from 'react';
import { Event, FormField } from '../../types';
import { FormBuilderTab } from './FormBuilderTab';
import { Check } from 'lucide-react';

interface RegistrationFormEditorProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
  onDraftUpdate?: (updates: Partial<Event>) => void;
}

export const RegistrationFormEditor: React.FC<RegistrationFormEditorProps> = ({ event, onUpdateEvent, onDraftUpdate }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const currentFields = event.formConfig || [];

  const handleFieldsChange = (newFields: FormField[]) => {
      // Update draft state immediately for preview
      if (onDraftUpdate) {
          onDraftUpdate({ formConfig: newFields });
      }
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API delay
    setTimeout(() => {
        // Use the current event (which holds draft state) to persist
        onUpdateEvent(event);
        setIsSaving(false);
        setShowSaveSuccess(true);
        // Auto close the dialog after 1.5 seconds
        setTimeout(() => setShowSaveSuccess(false), 1500);
    }, 800);
  };

  return (
    <>
      <FormBuilderTab 
        fields={currentFields} 
        onChange={handleFieldsChange} 
        showSystemFields={true}
        onSave={handleSave}
        isSaving={isSaving}
      />
      
      {/* Success Confirmation Dialog */}
      {showSaveSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center max-w-sm w-full mx-4 animate-in zoom-in-95 duration-200 border border-slate-100">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-sm ring-4 ring-emerald-50">
                    <Check size={32} strokeWidth={3} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Success!</h3>
                <p className="text-slate-600 font-medium">Form Saved Successfully</p>
            </div>
        </div>
      )}
    </>
  );
};
