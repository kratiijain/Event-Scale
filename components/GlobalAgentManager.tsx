
import React, { useState, useEffect } from 'react';
import { Event, RegistrationAgent } from '../types';
import { MockService } from '../services/mockService';
import { 
  Users, Search, Filter, Plus, Edit2, Trash2, Key, X, Check,
  Briefcase, AlertCircle
} from 'lucide-react';

interface GlobalAgentManagerProps {
  events: Event[];
  onUpdate: () => void;
}

export const GlobalAgentManager: React.FC<GlobalAgentManagerProps> = ({ events, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [agents, setAgents] = useState<RegistrationAgent[]>([]);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAgentId, setCurrentAgentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    eventIds: [] as string[]
  });

  useEffect(() => {
    // Deduplicate agents from all events
    const allAgentsMap = new Map<string, RegistrationAgent>();
    events.forEach(event => {
      if (event.agents) {
        event.agents.forEach(agent => {
          if (!allAgentsMap.has(agent.id)) {
            allAgentsMap.set(agent.id, agent);
          }
        });
      }
    });
    setAgents(Array.from(allAgentsMap.values()));
  }, [events]);

  const filteredAgents = agents.filter(agent => 
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    agent.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setFormData({ name: '', email: '', password: '', eventIds: [] });
    setIsEditing(false);
    setCurrentAgentId(null);
    setShowModal(true);
  };

  const handleOpenEdit = (agent: RegistrationAgent) => {
    setFormData({
      name: agent.name,
      email: agent.email,
      password: agent.password || agent.accessCode || '',
      eventIds: agent.eventIds || []
    });
    setIsEditing(true);
    setCurrentAgentId(agent.id);
    setShowModal(true);
  };

  const handleDelete = async (agentId: string) => {
    if (!window.confirm("Are you sure you want to delete this agent? They will lose access to all assigned events.")) return;
    await MockService.deleteAgent(agentId);
    onUpdate(); // Trigger refresh in parent
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    if (isEditing && currentAgentId) {
      await MockService.updateAgent(currentAgentId, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        eventIds: formData.eventIds
      });
    } else {
      await MockService.addAgent(formData.eventIds, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        active: true
      });
    }

    setIsSaving(false);
    setShowModal(false);
    onUpdate();
  };

  const toggleEventSelection = (eventId: string) => {
    setFormData(prev => {
      const exists = prev.eventIds.includes(eventId);
      if (exists) {
        return { ...prev, eventIds: prev.eventIds.filter(id => id !== eventId) };
      } else {
        return { ...prev, eventIds: [...prev.eventIds, eventId] };
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Agents</h2>
          <p className="text-slate-500">Manage all staff members and their event access.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-slate-900/20 active:scale-95"
        >
          <Plus size={18} />
          Add Agent
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
                type="text" 
                placeholder="Search agents..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                <Filter size={16} />
                Status
            </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">Agent Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Event Access</th>
              <th className="px-6 py-4 font-medium">Password</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAgents.length > 0 ? (
              filteredAgents.map(agent => (
                <tr key={agent.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-slate-900">{agent.name}</td>
                  <td className="px-6 py-4 text-slate-500">{agent.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {agent.eventIds.length > 0 ? (
                        agent.eventIds.map(eid => {
                          const evt = events.find(e => e.id === eid);
                          return evt ? (
                            <span key={eid} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 max-w-[150px] truncate">
                              {evt.title}
                            </span>
                          ) : null;
                        })
                      ) : (
                        <span className="text-slate-400 text-xs italic">No events assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-500 font-mono text-xs">
                      <Key size={12} />
                      <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200">
                        {agent.password || agent.accessCode}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleOpenEdit(agent)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(agent.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                  No agents found. Add one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{isEditing ? 'Edit Agent' : 'Add New Agent'}</h3>
                <p className="text-sm text-slate-500">Configure access credentials.</p>
              </div>
              <button onClick={() => setShowModal(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input 
                  required 
                  type="email" 
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                  placeholder="agent@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                <input 
                  required 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    required 
                    type="text" 
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                    placeholder="Enter login password"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Briefcase size={14} /> Event Access
                </label>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 max-h-48 overflow-y-auto space-y-1">
                  {events.length > 0 ? (
                    events.map(evt => (
                      <label key={evt.id} className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${formData.eventIds.includes(evt.id) ? 'bg-primary-600 border-primary-600 text-white' : 'bg-white border-slate-300'}`}>
                          {formData.eventIds.includes(evt.id) && <Check size={12} strokeWidth={3} />}
                          <input 
                            type="checkbox" 
                            className="hidden" 
                            checked={formData.eventIds.includes(evt.id)}
                            onChange={() => toggleEventSelection(evt.id)}
                          />
                        </div>
                        <span className={`text-sm font-medium ${formData.eventIds.includes(evt.id) ? 'text-primary-700' : 'text-slate-600'}`}>{evt.title}</span>
                      </label>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400 p-2 italic flex items-center gap-2">
                      <AlertCircle size={14} /> No events created yet.
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-400">Select the events this agent is authorized to manage.</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isSaving ? 'Saving...' : (isEditing ? 'Update Agent' : 'Create Agent')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
