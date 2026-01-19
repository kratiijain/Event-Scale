
import React, { useState } from 'react';
import { Ticket, Plus, Edit2, Trash2, X } from 'lucide-react';
import { Event, TicketType } from '../../types';

interface TicketsTabProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
}

export const TicketsTab: React.FC<TicketsTabProps> = ({ event, onUpdateEvent }) => {
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [ticketForm, setTicketForm] = useState({
    name: '',
    price: 0,
    capacity: 100,
    description: '',
    salesEndsAt: ''
  });

  const handleAddTicket = () => {
    setTicketForm({
        name: '',
        price: 0,
        capacity: 100,
        description: '',
        salesEndsAt: ''
    });
    setEditingTicketId(null);
    setShowTicketModal(true);
  };

  const handleEditTicket = (ticket: TicketType) => {
    setTicketForm({
        name: ticket.name,
        price: ticket.price,
        capacity: ticket.capacity,
        description: ticket.description || '',
        salesEndsAt: ticket.salesEndsAt || ''
    });
    setEditingTicketId(ticket.id);
    setShowTicketModal(true);
  };

  const handleDeleteTicket = (ticketId: string) => {
    if (window.confirm('Are you sure you want to delete this ticket type?')) {
        const updatedTicketTypes = (event.ticketTypes || []).filter(t => t.id !== ticketId);
        // Recalculate total capacity
        const newTotalCapacity = updatedTicketTypes.reduce((acc, t) => acc + t.capacity, 0);
        
        onUpdateEvent({ 
            ...event, 
            ticketTypes: updatedTicketTypes,
            capacity: newTotalCapacity 
        });
    }
  };

  const handleSaveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const currentTickets = event.ticketTypes || [];
    let updatedTickets;

    if (editingTicketId) {
        updatedTickets = currentTickets.map(t => t.id === editingTicketId ? {
            ...t,
            ...ticketForm
        } : t);
    } else {
        const newTicket: TicketType = {
            id: `tix-${Date.now()}`,
            sold: 0,
            ...ticketForm
        };
        updatedTickets = [...currentTickets, newTicket];
    }
    
    // Recalculate total capacity
    const newTotalCapacity = updatedTickets.reduce((acc, t) => acc + t.capacity, 0);

    onUpdateEvent({ 
        ...event, 
        ticketTypes: updatedTickets,
        capacity: newTotalCapacity 
    });
    setShowTicketModal(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in fade-in">
       <div className="flex justify-between items-center mb-6">
          <div>
             <h3 className="font-bold text-slate-900">Ticket Types</h3>
             <p className="text-sm text-slate-500">Manage admission tickets and pricing.</p>
          </div>
          <button 
              onClick={handleAddTicket}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors"
          >
             + Add Ticket Type
          </button>
       </div>
       
       {event.ticketTypes && event.ticketTypes.length > 0 ? (
          <div className="space-y-4">
             {event.ticketTypes.map(ticket => (
                <div key={ticket.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                   <div>
                      <p className="font-bold text-slate-900">{ticket.name}</p>
                      <p className="text-sm text-slate-500 max-w-md">{ticket.description || 'No description provided.'}</p>
                   </div>
                   <div className="flex items-center gap-6">
                      <div className="text-right">
                          <p className="font-bold text-slate-900">
                              {ticket.price === 0 ? 'FREE' : `R ${ticket.price.toLocaleString()}`}
                          </p>
                          <p className="text-xs text-slate-500">{ticket.sold} / {ticket.capacity} sold</p>
                      </div>
                      <div className="flex gap-2">
                          <button 
                              onClick={() => handleEditTicket(ticket)}
                              className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                              <Edit2 size={16} />
                          </button>
                          <button 
                              onClick={() => handleDeleteTicket(ticket.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                              <Trash2 size={16} />
                          </button>
                      </div>
                   </div>
                </div>
             ))}
          </div>
       ) : (
          <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
             <Ticket size={48} className="mx-auto mb-3 opacity-50" />
             <p>No ticket types configured.</p>
          </div>
       )}

      {/* Ticket Type Modal */}
      {showTicketModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md m-4 flex flex-col animate-in zoom-in-95 overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="text-lg font-bold text-slate-900">{editingTicketId ? 'Edit Ticket Type' : 'Add Ticket Type'}</h3>
                      <button onClick={() => setShowTicketModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  
                  <form onSubmit={handleSaveTicket} className="p-6 space-y-4">
                      <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">Ticket Name</label>
                          <input 
                              required
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                              placeholder="e.g. General Admission"
                              value={ticketForm.name}
                              onChange={e => setTicketForm({...ticketForm, name: e.target.value})}
                          />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-500 uppercase">Price (R)</label>
                              <input 
                                  required
                                  type="number"
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                                  value={ticketForm.price}
                                  onChange={e => setTicketForm({...ticketForm, price: parseFloat(e.target.value) || 0})}
                              />
                          </div>
                          <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-500 uppercase">Capacity</label>
                              <input 
                                  required
                                  type="number"
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                                  value={ticketForm.capacity}
                                  onChange={e => setTicketForm({...ticketForm, capacity: parseInt(e.target.value) || 0})}
                              />
                          </div>
                      </div>

                      <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                          <textarea 
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm h-20"
                              placeholder="Describe what's included..."
                              value={ticketForm.description}
                              onChange={e => setTicketForm({...ticketForm, description: e.target.value})}
                          />
                      </div>

                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowTicketModal(false)} className="flex-1 py-2 text-slate-600 font-bold text-sm hover:bg-slate-50 rounded-lg">Cancel</button>
                          <button type="submit" className="flex-1 py-2 bg-primary-600 text-white font-bold text-sm rounded-lg hover:bg-primary-700 shadow-md">Save Ticket</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
