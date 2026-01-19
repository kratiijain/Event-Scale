
import React, { useState } from 'react';
import { 
  Heading, List, CheckSquare, AlignLeft, Type, Lock, 
  GripVertical, Trash2, LayoutDashboard, Save, Check,
  ChevronDown, ChevronUp, Hash, Mail, Calendar, Phone, User,
  Settings2, ToggleLeft, ToggleRight, EyeOff, Eye
} from 'lucide-react';
import { FormField, FormFieldType } from '../../types';
import { SYSTEM_FIELD_DEFINITIONS } from '../../constants';

interface FormBuilderTabProps {
  fields: FormField[];
  onChange: (fields: FormField[]) => void;
  showSystemFields?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
}

export const FormBuilderTab: React.FC<FormBuilderTabProps> = ({ 
  fields, onChange, showSystemFields = false, onSave, isSaving = false
}) => {
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showSystemConfig, setShowSystemConfig] = useState(showSystemFields);

  // Split fields for UI handling
  const systemFields = fields.filter(f => f.systemKey);
  const customFields = fields.filter(f => !f.systemKey);

  const handleToolboxDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('inputType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const inputType = e.dataTransfer.getData('inputType');
    
    // Handling Toolbox Drop (New Field)
    if (inputType) {
        addCustomField(inputType as FormFieldType, dropIndex);
        return;
    }

    // Handling Reorder Drop (Only within custom fields)
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
        const currentSystemFields = [...systemFields];
        const currentCustomFields = [...customFields];
        
        const [removed] = currentCustomFields.splice(draggedIndex, 1);
        currentCustomFields.splice(dropIndex, 0, removed);
        
        // Final order: System Fields (Fixed at top) + Custom Fields (Reordered)
        onChange([...currentSystemFields, ...currentCustomFields]);
    }
    setDraggedIndex(null);
  };

  const toggleSystemField = (systemKey: string, active: boolean) => {
      if (active) {
          const def = SYSTEM_FIELD_DEFINITIONS.find(d => d.systemKey === systemKey);
          if (def) {
              const newField: FormField = {
                  ...def,
                  id: `sys_${systemKey}_${Date.now()}`
              };
              // Add system fields to the beginning, preserving existing custom fields
              // We need to re-sort system fields based on their definition order to keep them consistent at top
              const existingSystemFields = fields.filter(f => f.systemKey);
              const existingCustomFields = fields.filter(f => !f.systemKey);
              
              const updatedSystemFields = [...existingSystemFields, newField];
              // Optional: Sort system fields by definition order
              updatedSystemFields.sort((a, b) => {
                  const idxA = SYSTEM_FIELD_DEFINITIONS.findIndex(d => d.systemKey === a.systemKey);
                  const idxB = SYSTEM_FIELD_DEFINITIONS.findIndex(d => d.systemKey === b.systemKey);
                  return idxA - idxB;
              });

              onChange([...updatedSystemFields, ...existingCustomFields]);
          }
      } else {
          onChange(fields.filter(f => f.systemKey !== systemKey));
      }
  };

  const updateSystemFieldRequirement = (systemKey: string, required: boolean) => {
      onChange(fields.map(f => f.systemKey === systemKey ? { ...f, required } : f));
  };

  const addCustomField = (type: FormFieldType, index?: number) => {
    const newField: FormField = {
        id: `fld_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        label: type === 'header' ? 'New Section Header' : `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        required: false,
        placeholder: type === 'header' ? undefined : '',
        options: (type === 'select' || type === 'checkbox') ? ['Option 1', 'Option 2', 'Option 3'] : undefined
    };

    const currentSystemFields = fields.filter(f => f.systemKey);
    const currentCustomFields = [...customFields];

    if (typeof index === 'number') {
        currentCustomFields.splice(index, 0, newField);
    } else {
        currentCustomFields.push(newField);
    }
    
    onChange([...currentSystemFields, ...currentCustomFields]);
    setActiveFieldId(newField.id);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    onChange(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id: string) => {
    if (window.confirm('Are you sure you want to remove this field?')) {
        onChange(fields.filter(f => f.id !== id));
        if (activeFieldId === id) setActiveFieldId(null);
    }
  };

  const handleOptionsChange = (id: string, rawText: string) => {
    const options = rawText.split('\n');
    updateField(id, { options });
  };

  const toggleExpand = (id: string) => {
    setActiveFieldId(activeFieldId === id ? null : id);
  };

  const ToolboxItem = ({ type, icon: Icon, label }: { type: string, icon: any, label: string }) => (
    <div 
        draggable
        onDragStart={(e) => handleToolboxDragStart(e, type)}
        onClick={() => addCustomField(type as FormFieldType)}
        className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-primary-500 hover:shadow-sm transition-all group select-none"
    >
        <div className="text-slate-400 group-hover:text-primary-600"><Icon size={18} /></div>
        <span className="text-sm font-medium text-slate-700">{label}</span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-22rem)] animate-in fade-in slide-in-from-bottom-2 duration-300">
        {/* Toolbox Column - Sticky */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Custom Fields</h3>
                <div className="grid grid-cols-1 gap-2">
                    <ToolboxItem type="text" icon={Type} label="Single Line Text" />
                    <ToolboxItem type="textarea" icon={AlignLeft} label="Paragraph Text" />
                    <ToolboxItem type="select" icon={List} label="Drop Down" />
                    <ToolboxItem type="number" icon={Hash} label="Number" />
                    <ToolboxItem type="checkbox" icon={CheckSquare} label="Checkboxes" />
                    <ToolboxItem type="header" icon={Heading} label="Section Break" />
                </div>
            </div>
            
            <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Advanced</h3>
                <div className="grid grid-cols-1 gap-2">
                    <ToolboxItem type="date" icon={Calendar} label="Date Picker" />
                    <ToolboxItem type="email" icon={Mail} label="Email Address" />
                    <ToolboxItem type="phone" icon={Phone} label="Phone Number" />
                </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
               <p className="text-xs text-slate-500 text-center leading-relaxed">
                  Drag items to the builder area on the right to add unique questions for this event.
               </p>
            </div>
        </div>

        {/* Canvas Column */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-900">Form Builder</h3>
                    <span className="text-xs font-medium px-2 py-0.5 bg-slate-200 text-slate-600 rounded-full">{fields.length} Fields</span>
                </div>
                {onSave && (
                    <button 
                        onClick={onSave}
                        disabled={isSaving}
                        className="px-4 py-1.5 bg-primary-600 text-white rounded-lg font-bold text-xs hover:bg-primary-700 transition-all shadow-md active:scale-95 flex items-center gap-2 disabled:opacity-70"
                    >
                        {isSaving ? 'Saving...' : <><Save size={14} /> Save Changes</>}
                    </button>
                )}
            </div>
            
            <div className="flex-1 overflow-y-auto bg-slate-50/50 custom-scrollbar p-6">
                
                {/* System Fields Configuration Toggle */}
                {showSystemFields && (
                    <div className="mb-6 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <div 
                            className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => setShowSystemConfig(!showSystemConfig)}
                        >
                            <div className="flex items-center gap-2">
                                <Settings2 size={16} className="text-primary-600" />
                                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Standard Fields Configuration</h4>
                            </div>
                            {showSystemConfig ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                        </div>
                        
                        {showSystemConfig && (
                            <div className="p-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
                                {SYSTEM_FIELD_DEFINITIONS.map(def => {
                                    const activeField = fields.find(f => f.systemKey === def.systemKey);
                                    const isActive = !!activeField;
                                    
                                    return (
                                        <div key={def.systemKey} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${isActive ? 'bg-primary-50/50 border-primary-100' : 'bg-white border-slate-100'}`}>
                                            <div className="flex items-center gap-3">
                                                <button 
                                                    onClick={() => toggleSystemField(def.systemKey!, !isActive)}
                                                    className={`w-10 h-6 rounded-full p-1 transition-colors flex items-center ${isActive ? 'bg-primary-600 justify-end' : 'bg-slate-300 justify-start'}`}
                                                >
                                                    <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
                                                </button>
                                                <div>
                                                    <span className={`text-sm font-bold ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>{def.label}</span>
                                                    {def.helpText && <p className="text-[10px] text-slate-400 hidden sm:block">{def.helpText}</p>}
                                                </div>
                                            </div>

                                            {isActive && (
                                                <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={activeField.required}
                                                        onChange={(e) => updateSystemFieldRequirement(def.systemKey!, e.target.checked)}
                                                        className="rounded text-primary-600 focus:ring-primary-500 border-slate-300"
                                                    />
                                                    Required
                                                </label>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Form Canvas Area */}
                <div className="space-y-3 pb-20">
                    
                    {/* Visual: System Fields (Locked at top) */}
                    {systemFields.map(field => (
                        <div key={field.id} className="relative group opacity-80 select-none">
                            <div className="absolute inset-0 bg-slate-50/50 z-10 rounded-lg"></div>
                            <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="text-slate-300 p-1">
                                        <Lock size={16} />
                                    </div>
                                    <div>
                                        <span className="font-bold text-sm text-slate-700">{field.label}</span>
                                        <span className="ml-2 text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">System Field</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 z-20">
                                    {field.required && <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Required</span>}
                                    {/* Quick toggle to remove system field directly from list */}
                                    <button 
                                        onClick={() => toggleSystemField(field.systemKey!, false)}
                                        className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                                        title="Disable field"
                                    >
                                        <EyeOff size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Separator if both types exist */}
                    {systemFields.length > 0 && customFields.length > 0 && (
                        <div className="flex items-center gap-4 py-2">
                            <div className="h-px bg-slate-200 flex-1"></div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Custom Fields Below</span>
                            <div className="h-px bg-slate-200 flex-1"></div>
                        </div>
                    )}

                    {/* Visual: Custom Fields (Draggable) */}
                    <div 
                        className="space-y-3 min-h-[200px] transition-all"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, customFields.length)}
                    >
                        {customFields.length === 0 && (
                            <div className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 p-8 transition-colors hover:border-primary-400 hover:bg-primary-50/10 h-40">
                                <LayoutDashboard size={32} className="mb-2 opacity-50" />
                                <p className="text-sm font-bold">Drop Custom Fields Here</p>
                                <p className="text-xs">Drag from the toolbox on the left</p>
                            </div>
                        )}

                        {customFields.map((field, index) => {
                            const isExpanded = activeFieldId === field.id;
                            
                            return (
                                <div 
                                    key={field.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, index)}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => { e.stopPropagation(); handleDrop(e, index); }}
                                    className={`group relative rounded-lg border transition-all bg-white shadow-sm
                                        ${isExpanded ? 'border-primary-500 ring-1 ring-primary-500 z-10' : 'border-slate-200 hover:border-slate-300'}
                                        ${draggedIndex === index ? 'opacity-30 border-dashed border-slate-400' : 'opacity-100'}
                                    `}
                                >
                                    {/* Header / Summary Row */}
                                    <div 
                                        onClick={() => toggleExpand(field.id)}
                                        className={`flex items-center justify-between p-3 cursor-pointer ${isExpanded ? 'bg-primary-50/30 border-b border-primary-100' : 'bg-white rounded-lg'}`}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors">
                                                <GripVertical size={16} />
                                            </div>
                                            <div className="truncate min-w-0 flex items-center gap-2">
                                                {field.type === 'header' ? (
                                                    <Heading size={16} className="text-slate-400 shrink-0" />
                                                ) : (
                                                    <span className={`w-2 h-2 rounded-full ${field.required ? 'bg-red-500' : 'bg-slate-300'}`}></span>
                                                )}
                                                <span className="font-bold text-sm text-slate-700 truncate">{field.label || '(Untitled Field)'}</span>
                                                {field.required && <span className="text-red-500 text-[10px] font-bold border border-red-100 bg-red-50 px-1 rounded">Required</span>}
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-[10px] text-slate-400 uppercase tracking-wide font-medium bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{field.type}</span>
                                            {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                                        </div>
                                    </div>

                                    {/* Expanded Editor */}
                                    {isExpanded && (
                                        <div className="p-4 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200 cursor-default bg-white rounded-b-lg" onClick={e => e.stopPropagation()}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-500 uppercase">Field Label</label>
                                                    <input 
                                                        autoFocus
                                                        className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 outline-none bg-white transition-all"
                                                        value={field.label}
                                                        onChange={(e) => updateField(field.id, { label: e.target.value })}
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-500 uppercase">Validation</label>
                                                    <label className={`flex items-center justify-between p-2 border rounded-lg transition-colors cursor-pointer ${field.required ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                                                        <span className={`text-sm font-medium ${field.required ? 'text-green-700' : 'text-slate-600'}`}>Required Field</span>
                                                        <input 
                                                            type="checkbox" 
                                                            checked={field.required}
                                                            onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                                            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-slate-300"
                                                        />
                                                    </label>
                                                </div>
                                            </div>

                                            {(field.type === 'select' || field.type === 'checkbox') && (
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-500 uppercase flex justify-between">
                                                        <span>Options</span>
                                                        <span className="text-[10px] font-normal lowercase">one per line</span>
                                                    </label>
                                                    <textarea 
                                                        className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 outline-none min-h-[100px] font-mono bg-slate-50 focus:bg-white transition-colors"
                                                        value={field.options?.join('\n')}
                                                        onChange={(e) => handleOptionsChange(field.id, e.target.value)}
                                                        placeholder="Option 1&#10;Option 2&#10;Option 3"
                                                    />
                                                </div>
                                            )}

                                            {field.type !== 'header' && field.type !== 'select' && field.type !== 'checkbox' && (
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-500 uppercase">Placeholder Text</label>
                                                    <input 
                                                        className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 outline-none bg-white transition-all"
                                                        value={field.placeholder || ''}
                                                        onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                                                        placeholder={`e.g. Enter your ${field.label.toLowerCase()}...`}
                                                    />
                                                </div>
                                            )}

                                            {field.type === 'header' && (
                                                <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-700 flex items-center gap-2">
                                                    <Heading size={14} />
                                                    Section Headers are used to visually separate parts of your form. They do not collect input.
                                                </div>
                                            )}
                                            
                                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                                <span className="text-[10px] text-slate-300 font-mono select-all">ID: {field.id}</span>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); removeField(field.id); }}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={14} /> Remove Field
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};
