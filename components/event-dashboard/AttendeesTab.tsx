
import React, { useState, useEffect, useRef } from 'react';
import { Search, Download, Check, Plus, MoreHorizontal, Edit2, Trash2, X, User, Ticket, QrCode, AlertCircle, Camera, Search as SearchIcon } from 'lucide-react';
import { Attendee, Event } from '../../types';
import { MockService } from '../../services/mockService';
import { Html5Qrcode } from "html5-qrcode";

interface AttendeesTabProps {
  attendees: Attendee[];
  event: Event;
  viewMode?: 'organiser' | 'agent';
}

export const AttendeesTab: React.FC<AttendeesTabProps> = ({ attendees, event, viewMode = 'organiser' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [localAttendees, setLocalAttendees] = useState<Attendee[]>(attendees);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAttendeeId, setCurrentAttendeeId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    ticketType: '',
    status: 'REGISTERED' as 'REGISTERED' | 'CHECKED-IN' | 'CHECKED-OUT'
  });
  const [isSaving, setIsSaving] = useState(false);

  // Scan Modal State
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanResult, setScanResult] = useState<Attendee | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [manualTicketId, setManualTicketId] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScannerRunning, setIsScannerRunning] = useState(false);

  // Sync props to local state when parent updates
  useEffect(() => {
    setLocalAttendees(attendees);
  }, [attendees]);

  // Scanner Logic
  useEffect(() => {
    if (showScanModal && !isScannerRunning) {
      const startScanner = async () => {
        try {
          // Small delay to ensure DOM is ready
          await new Promise(resolve => setTimeout(resolve, 300));
          
          if (!document.getElementById("reader")) return;

          const html5QrCode = new Html5Qrcode("reader");
          scannerRef.current = html5QrCode;

          await html5QrCode.start(
            { facingMode: "environment" },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 }
            },
            (decodedText) => {
              handleScanSuccess(decodedText);
            },
            (errorMessage) => {
              // Ignore standard scanning errors
            }
          );
          setIsScannerRunning(true);
        } catch (err) {
          console.error("Error starting scanner", err);
          setScanError("Could not access camera. Please check permissions or use manual entry.");
        }
      };

      startScanner();
    }

    return () => {
      if (scannerRef.current && isScannerRunning) {
        scannerRef.current.stop().then(() => {
            scannerRef.current?.clear();
            setIsScannerRunning(false);
        }).catch(err => console.error("Failed to stop scanner", err));
      }
    };
  }, [showScanModal]);

  const handleScanSuccess = (ticketId: string) => {
      // Pause detection temporarily or just handle the logic
      const attendee = localAttendees.find(a => a.ticketId === ticketId || a.id === ticketId);
      if (attendee) {
          setScanResult(attendee);
          setScanError(null);
          // Play a beep sound if possible (omitted for simplicity)
      } else {
          setScanError(`Ticket ID '${ticketId}' not found.`);
          setScanResult(null);
      }
  };

  const handleManualScanSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleScanSuccess(manualTicketId);
  };

  const confirmCheckIn = async () => {
      if (!scanResult) return;
      
      const updated: Attendee = {
          ...scanResult,
          status: 'CHECKED-IN',
          checkedIn: true,
          checkInTime: new Date().toISOString(),
          checkInHistory: [...(scanResult.checkInHistory || []), new Date().toISOString()]
      };

      await MockService.updateAttendee(updated);
      setLocalAttendees(prev => prev.map(a => a.id === updated.id ? updated : a));
      setScanResult(updated); // Update the result view to show success
  };

  const closeScanModal = () => {
      setShowScanModal(false);
      setScanResult(null);
      setScanError(null);
      setManualTicketId('');
      if (scannerRef.current && isScannerRunning) {
          scannerRef.current.stop().then(() => {
              scannerRef.current?.clear();
              setIsScannerRunning(false);
          }).catch(console.error);
      }
  };

  // --- CRUD Handlers ---

  const filteredAttendees = localAttendees.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.ticketId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      ticketType: event.ticketTypes?.[0]?.name || 'General Admission',
      status: 'REGISTERED'
    });
    setIsEditing(false);
    setCurrentAttendeeId(null);
    setShowModal(true);
  };

  const handleOpenEdit = (attendee: Attendee) => {
    setFormData({
      name: attendee.name,
      email: attendee.email,
      ticketType: attendee.ticketType,
      status: attendee.status
    });
    setIsEditing(true);
    setCurrentAttendeeId(attendee.id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this registration?")) {
      await MockService.deleteAttendee(id);
      setLocalAttendees(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    if (isEditing && currentAttendeeId) {
      const updated: Attendee = {
        ...localAttendees.find(a => a.id === currentAttendeeId)!,
        name: formData.name,
        email: formData.email,
        ticketType: formData.ticketType,
        status: formData.status,
        checkedIn: formData.status === 'CHECKED-IN',
        checkInTime: formData.status === 'CHECKED-IN' ? new Date().toISOString() : undefined
      };
      await MockService.updateAttendee(updated);
      setLocalAttendees(prev => prev.map(a => a.id === currentAttendeeId ? updated : a));
    } else {
      const newAttendee: Attendee = {
        id: `att-${Date.now()}`,
        eventId: event.id,
        name: formData.name,
        email: formData.email,
        ticketType: formData.ticketType,
        status: formData.status,
        checkedIn: formData.status === 'CHECKED-IN',
        registrationDate: new Date().toISOString(),
        ticketId: `TIX-${Math.floor(Math.random() * 10000)}`,
        checkInHistory: []
      };
      await MockService.addAttendee(newAttendee);
      setLocalAttendees(prev => [newAttendee, ...prev]);
    }

    setIsSaving(false);
    setShowModal(false);
  };

  const escapeCsv = (val: string | number | undefined | null) => {
    if (val === undefined || val === null) return '""';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const handleExport = () => {
    if (!filteredAttendees.length) {
        alert("No registrations to export.");
        return;
    }

    // 1. Define Headers based on Event Form Configuration
    const formFields = (event.formConfig || []).filter(f => f.type !== 'header');
    
    const headers = [
        'Registration ID',
        'Ticket ID',
        'Ticket Type',
        'Status',
        'Check-in Status',
        'Check-in Time',
        'Registration Date',
        ...formFields.map(f => f.label)
    ];

    // 2. Map Rows
    const csvRows = filteredAttendees.map(att => {
        const rowData = [
            att.id,
            att.ticketId || '',
            att.ticketType,
            att.status,
            att.checkedIn ? 'Yes' : 'No',
            att.checkInTime ? new Date(att.checkInTime).toLocaleString() : '',
            new Date(att.registrationDate).toLocaleString(),
            ...formFields.map(field => {
                // Priority 1: Check Custom Answers
                const customAnswer = att.customAnswers?.find(a => a.fieldId === field.id)?.value;
                if (customAnswer !== undefined) return customAnswer;

                // Priority 2: Check System Field Mappings
                if (field.systemKey === 'firstName') return att.name.split(' ')[0] || '';
                if (field.systemKey === 'lastName') return att.name.split(' ').slice(1).join(' ') || '';
                if (field.systemKey === 'email') return att.email || '';
                if (field.systemKey === 'mobile' || field.systemKey === 'phone') return att.phone || '';
                
                // Fallback: Check if attendee object has a property with the system key
                if (field.systemKey && (att as any)[field.systemKey]) return (att as any)[field.systemKey];

                return '';
            })
        ];
        return rowData.map(escapeCsv).join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');

    // 3. Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `${event.title.replace(/[^a-z0-9]/gi, '_')}_Registrations_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
          <div className="relative flex-1 w-full sm:max-w-md">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search registrations..."
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button 
              onClick={() => setShowScanModal(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 rounded-lg shadow-sm transition-colors"
            >
               <QrCode size={16} /> Scan
            </button>
            <button 
              onClick={handleOpenAdd}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-bold hover:bg-primary-700 rounded-lg shadow-sm transition-colors"
            >
               <Plus size={16} /> Add <span className="hidden sm:inline">Registration</span>
            </button>
            <button 
                onClick={handleExport}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors"
                title="Download CSV"
            >
               <Download size={16} /> Export
            </button>
          </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
         <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase text-[10px] font-bold tracking-wider">
               <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Ticket Type</th>
                  <th className="px-6 py-3">Reg Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {filteredAttendees.map(attendee => (
                  <tr key={attendee.id} className="hover:bg-slate-50 group">
                     <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{attendee.name}</div>
                        <div className="text-xs text-slate-500">{attendee.email}</div>
                        {attendee.ticketId && <div className="text-[10px] text-slate-400 font-mono mt-0.5">{attendee.ticketId}</div>}
                     </td>
                     <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium border border-slate-200 whitespace-nowrap">
                           {attendee.ticketType}
                        </span>
                     </td>
                     <td className="px-6 py-4 text-slate-500 text-xs">
                        {new Date(attendee.registrationDate).toLocaleDateString()}
                     </td>
                     <td className="px-6 py-4">
                        {attendee.status === 'CHECKED-IN' ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                                <Check size={12} /> Checked In
                            </span>
                        ) : attendee.status === 'CHECKED-OUT' ? (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold text-xs bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                                Checked Out
                            </span>
                        ) : (
                            <span className="text-slate-500 text-xs font-medium bg-slate-100 px-2 py-1 rounded-full border border-slate-200">Registered</span>
                        )}
                     </td>
                     <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                              onClick={() => handleOpenEdit(attendee)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Edit Registration"
                           >
                              <Edit2 size={16} />
                           </button>
                           <button 
                              onClick={() => handleDelete(attendee.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete Registration"
                           >
                              <Trash2 size={16} />
                           </button>
                        </div>
                     </td>
                  </tr>
               ))}
               {filteredAttendees.length === 0 && (
                  <tr>
                     <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">No registrations found.</td>
                  </tr>
               )}
            </tbody>
         </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white rounded-2xl shadow-xl w-full max-w-md m-4 flex flex-col animate-in zoom-in-95">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="text-lg font-bold text-slate-900">{isEditing ? 'Edit Registration' : 'New Registration'}</h3>
                 <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                       <User size={12} /> Full Name
                    </label>
                    <input 
                       required
                       value={formData.name}
                       onChange={e => setFormData({...formData, name: e.target.value})}
                       className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                       placeholder="e.g. Jane Doe"
                    />
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                    <input 
                       required
                       type="email"
                       value={formData.email}
                       onChange={e => setFormData({...formData, email: e.target.value})}
                       className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                       placeholder="jane@example.com"
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                          <Ticket size={12} /> Ticket Type
                       </label>
                       <select 
                          value={formData.ticketType}
                          onChange={e => setFormData({...formData, ticketType: e.target.value})}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm bg-white"
                       >
                          {event.ticketTypes?.map(t => (
                             <option key={t.id} value={t.name}>{t.name}</option>
                          ))}
                          {(!event.ticketTypes || event.ticketTypes.length === 0) && (
                             <option value="General">General</option>
                          )}
                       </select>
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                       <select 
                          value={formData.status}
                          onChange={e => setFormData({...formData, status: e.target.value as any})}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm bg-white"
                       >
                          <option value="REGISTERED">Registered</option>
                          <option value="CHECKED-IN">Checked In</option>
                          <option value="CHECKED-OUT">Checked Out</option>
                       </select>
                    </div>
                 </div>

                 <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 text-slate-600 font-bold text-sm hover:bg-slate-50 rounded-lg transition-colors border border-slate-200">
                       Cancel
                    </button>
                    <button 
                       type="submit" 
                       disabled={isSaving}
                       className="flex-1 py-2 bg-primary-600 text-white font-bold text-sm rounded-lg hover:bg-primary-700 shadow-md transition-colors"
                    >
                       {isSaving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Registration')}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      {showScanModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-in fade-in">
           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm m-4 flex flex-col animate-in zoom-in-95 overflow-hidden">
              <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <QrCode size={18} className="text-emerald-400" />
                    <span className="font-bold">Ticket Scanner</span>
                 </div>
                 <button onClick={closeScanModal} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                    <X size={18} />
                 </button>
              </div>

              <div className="relative bg-black h-64 flex items-center justify-center overflow-hidden">
                 <div id="reader" className="w-full h-full object-cover"></div>
                 {!isScannerRunning && !scanResult && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2">
                       <Camera size={32} />
                       <span className="text-xs">Starting Camera...</span>
                    </div>
                 )}
                 {scanResult && (
                    <div className="absolute inset-0 bg-emerald-500/90 flex flex-col items-center justify-center text-white animate-in zoom-in">
                       <div className="bg-white text-emerald-600 p-4 rounded-full mb-3 shadow-lg">
                          <Check size={32} strokeWidth={3} />
                       </div>
                       <span className="font-bold text-lg">Scan Successful</span>
                    </div>
                 )}
              </div>

              <div className="p-6">
                 {scanError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm">
                       <AlertCircle size={18} className="shrink-0 mt-0.5" />
                       <p>{scanError}</p>
                    </div>
                 )}

                 {scanResult ? (
                    <div className="space-y-4 text-center">
                       <div>
                          <h3 className="text-xl font-bold text-slate-900">{scanResult.name}</h3>
                          <p className="text-slate-500 text-sm">{scanResult.ticketType}</p>
                          <div className="inline-block mt-2 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-mono font-bold">
                             {scanResult.ticketId}
                          </div>
                       </div>

                       <div className="py-2 border-y border-slate-100 grid grid-cols-2 gap-4">
                          <div>
                             <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
                             <span className={`font-bold ${scanResult.status === 'CHECKED-IN' ? 'text-emerald-600' : 'text-slate-700'}`}>
                                {scanResult.status}
                             </span>
                          </div>
                          <div>
                             <span className="text-[10px] uppercase font-bold text-slate-400 block">Reg Date</span>
                             <span className="font-bold text-slate-700">{new Date(scanResult.registrationDate).toLocaleDateString()}</span>
                          </div>
                       </div>

                       <div className="flex gap-2 pt-2">
                          <button 
                             onClick={() => { setScanResult(null); setScanError(null); }}
                             className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
                          >
                             Scan Next
                          </button>
                          {scanResult.status !== 'CHECKED-IN' ? (
                             <button 
                                onClick={confirmCheckIn}
                                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-emerald-500/30"
                             >
                                Check In
                             </button>
                          ) : (
                             <div className="flex-1 py-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl font-bold flex items-center justify-center gap-2">
                                <Check size={18} /> Done
                             </div>
                          )}
                       </div>
                    </div>
                 ) : (
                    <div className="space-y-4">
                       <p className="text-center text-xs text-slate-400 uppercase tracking-widest font-bold">Or enter manually</p>
                       <form onSubmit={handleManualScanSubmit} className="flex gap-2">
                          <input 
                             value={manualTicketId}
                             onChange={(e) => setManualTicketId(e.target.value)}
                             placeholder="Enter Ticket ID..."
                             className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all font-mono text-sm"
                          />
                          <button 
                             type="submit"
                             disabled={!manualTicketId}
                             className="px-4 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors"
                          >
                             <SearchIcon size={20} />
                          </button>
                       </form>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}
   </div>
  );
};
