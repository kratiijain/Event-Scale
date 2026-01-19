
import React, { useState } from 'react';
import { Tag, Plus, Trash2, X } from 'lucide-react';
import { Event, Voucher } from '../../types';

interface VouchersTabProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
}

export const VouchersTab: React.FC<VouchersTabProps> = ({ event, onUpdateEvent }) => {
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [voucherForm, setVoucherForm] = useState<Partial<Voucher>>({
    code: '',
    type: 'percentage',
    value: 100,
    usageLimit: 10,
    active: true
  });

  const handleAddVoucher = () => {
    setVoucherForm({
        code: '',
        type: 'percentage',
        value: 100,
        usageLimit: 10,
        active: true
    });
    setShowVoucherModal(true);
  };

  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const newVoucher: Voucher = {
        id: `vchr-${Date.now()}`,
        code: voucherForm.code?.toUpperCase() || '',
        type: voucherForm.type as 'percentage' | 'fixed',
        value: Number(voucherForm.value),
        usageLimit: Number(voucherForm.usageLimit),
        usedCount: 0,
        active: true
    };

    onUpdateEvent({
        ...event,
        vouchers: [...(event.vouchers || []), newVoucher]
    });
    setShowVoucherModal(false);
  };

  const handleDeleteVoucher = (voucherId: string) => {
    if (window.confirm("Delete this voucher?")) {
        onUpdateEvent({
            ...event,
            vouchers: (event.vouchers || []).filter(v => v.id !== voucherId)
        });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in fade-in">
      <div className="flex justify-between items-center mb-6">
         <div>
            <h3 className="font-bold text-slate-900">Vouchers & Discounts</h3>
            <p className="text-sm text-slate-500">Create codes for VIP access or ticket discounts.</p>
         </div>
         <button 
            onClick={handleAddVoucher}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors flex items-center gap-2"
         >
            <Plus size={16} /> Create Voucher
         </button>
      </div>

      {event.vouchers && event.vouchers.length > 0 ? (
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
               <thead className="bg-slate-50 text-slate-500 font-bold">
                  <tr>
                     <th className="px-4 py-3 rounded-l-lg">Code</th>
                     <th className="px-4 py-3">Discount</th>
                     <th className="px-4 py-3">Usage</th>
                     <th className="px-4 py-3 rounded-r-lg text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  {event.vouchers.map(v => (
                     <tr key={v.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                           <div className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded inline-block">
                              {v.code}
                           </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 font-medium">
                           {v.type === 'percentage' ? `${v.value}% OFF` : `R ${v.value} OFF`}
                        </td>
                        <td className="px-4 py-3">
                           <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold ${v.usedCount >= v.usageLimit ? 'text-red-600' : 'text-emerald-600'}`}>
                                 {v.usedCount} / {v.usageLimit}
                              </span>
                              {v.usedCount >= v.usageLimit && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 rounded">Exhausted</span>}
                           </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                           <button 
                              onClick={() => handleDeleteVoucher(v.id)}
                              className="text-slate-400 hover:text-red-600 transition-colors"
                              title="Delete Voucher"
                           >
                              <Trash2 size={16} />
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      ) : (
         <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Tag size={48} className="mx-auto mb-3 opacity-50" />
            <p>No vouchers created yet.</p>
         </div>
      )}

      {/* Voucher Modal */}
      {showVoucherModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm m-4 flex flex-col animate-in zoom-in-95">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                   <h3 className="text-lg font-bold text-slate-900">Add Voucher Code</h3>
                   <button onClick={() => setShowVoucherModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                </div>
                <form onSubmit={handleSaveVoucher} className="p-6 space-y-4">
                   <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Code</label>
                      <input 
                         required
                         className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm uppercase tracking-wide"
                         placeholder="e.g. VIP100"
                         value={voucherForm.code}
                         onChange={e => setVoucherForm({...voucherForm, code: e.target.value.toUpperCase()})}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                         <label className="text-xs font-bold text-slate-500 uppercase">Discount Type</label>
                         <select
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm bg-white"
                            value={voucherForm.type}
                            onChange={e => setVoucherForm({...voucherForm, type: e.target.value as any})}
                         >
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount (R)</option>
                         </select>
                      </div>
                      <div className="space-y-1.5">
                         <label className="text-xs font-bold text-slate-500 uppercase">Value</label>
                         <input 
                            required
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                            value={voucherForm.value}
                            onChange={e => setVoucherForm({...voucherForm, value: parseFloat(e.target.value)})}
                         />
                      </div>
                   </div>
                   <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Usage Limit</label>
                      <input 
                         required
                         type="number"
                         min="1"
                         className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                         value={voucherForm.usageLimit}
                         onChange={e => setVoucherForm({...voucherForm, usageLimit: parseInt(e.target.value)})}
                         placeholder="Max times code can be used"
                      />
                   </div>

                   <div className="flex gap-3 pt-2">
                       <button type="button" onClick={() => setShowVoucherModal(false)} className="flex-1 py-2 text-slate-600 font-bold text-sm hover:bg-slate-50 rounded-lg">Cancel</button>
                       <button type="submit" className="flex-1 py-2 bg-slate-900 text-white font-bold text-sm rounded-lg hover:bg-slate-800 shadow-md">Create Voucher</button>
                   </div>
                </form>
             </div>
          </div>
      )}
    </div>
  );
};
