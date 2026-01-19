
import React, { useState } from 'react';
import { OrganiserAccount, TransactionType } from '../types';
import { 
  Users, Search, Filter, Plus, MoreHorizontal, Shield, 
  DollarSign, Power, Trash2, LogIn, Lock, CheckCircle, X,
  LayoutGrid, Settings2
} from 'lucide-react';
import { PayFastIntegration } from './super-admin/PayFastIntegration';

interface SuperAdminDashboardProps {
  organisers: OrganiserAccount[];
  loading: boolean;
  onImpersonate: (organiser: OrganiserAccount) => void;
  onAddCredits: (organiserId: string, amount: number) => void;
  onUpdateOrganiser: (id: string, data: Partial<OrganiserAccount>) => void;
  onCreateOrganiser: (data: any) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ 
  organisers, loading, onImpersonate, onAddCredits, onUpdateOrganiser, onCreateOrganiser 
}) => {
  const [activeTab, setActiveTab] = useState<'accounts' | 'integrations'>('accounts');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrganiser, setSelectedOrganiser] = useState<OrganiserAccount | null>(null);
  
  // Modal States
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false); // Used for both Create and Edit
  const [creditAmount, setCreditAmount] = useState(0);
  
  // Edit/Create Form State
  const [formData, setFormData] = useState({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    status: 'active' as 'active' | 'suspended'
  });

  const filteredOrganisers = organisers.filter(org => 
    org.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    org.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openCreateModal = () => {
    setFormData({
      companyName: '',
      firstName: '',
      lastName: '',
      email: '',
      status: 'active'
    });
    setSelectedOrganiser(null);
    setShowEditModal(true);
  };

  const openEditModal = (org: OrganiserAccount) => {
    setFormData({
      companyName: org.companyName,
      firstName: org.firstName,
      lastName: org.lastName,
      email: org.email,
      status: org.status
    });
    setSelectedOrganiser(org);
    setShowEditModal(true);
  };

  const handleSaveOrganiser = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrganiser) {
      onUpdateOrganiser(selectedOrganiser.id, formData);
    } else {
      onCreateOrganiser({ ...formData, creditBalance: 0 });
    }
    setShowEditModal(false);
  };

  const handleCreditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrganiser && creditAmount !== 0) {
      onAddCredits(selectedOrganiser.id, creditAmount);
      setShowCreditModal(false);
      setCreditAmount(0);
    }
  };

  const handleResetPassword = () => {
    alert(`Password reset link sent to ${selectedOrganiser?.email}`);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading admin dashboard...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Shield className="text-purple-600" /> Super Admin
          </h2>
          <p className="text-slate-500">Manage event organiser accounts and system credits.</p>
        </div>
        {activeTab === 'accounts' && (
          <button 
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-slate-900/20 active:scale-95"
          >
            <Plus size={18} />
            Add Organiser
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6">
          <button 
            onClick={() => setActiveTab('accounts')}
            className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'accounts' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <LayoutGrid size={18} /> Accounts
          </button>
          <button 
            onClick={() => setActiveTab('integrations')}
            className={`pb-4 px-2 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'integrations' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <Settings2 size={18} /> Integrations
          </button>
        </nav>
      </div>

      {activeTab === 'integrations' ? (
        <PayFastIntegration />
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Total Accounts</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-2">{organisers.length}</h3>
                  </div>
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Users size={20} /></div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">System Credit Liability</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-2">
                      {organisers.reduce((acc, curr) => acc + curr.creditBalance, 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><DollarSign size={20} /></div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Suspended Accounts</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-2">
                      {organisers.filter(o => o.status === 'suspended').length}
                    </h3>
                  </div>
                  <div className="p-2 bg-red-50 text-red-600 rounded-lg"><Power size={20} /></div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search company or email..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                />
            </div>
            <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                    <Filter size={16} />
                    Status
                </button>
            </div>
          </div>

          {/* Organisers Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Company / Organiser</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Credit Balance</th>
                  <th className="px-6 py-4 font-medium">Joined</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrganisers.map(org => (
                  <tr key={org.id} className="hover:bg-slate-50/50 group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{org.companyName}</div>
                      <div className="text-xs text-slate-500">{org.firstName} {org.lastName} &bull; {org.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                        ${org.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}
                      `}>
                        {org.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono font-medium text-slate-700">{org.creditBalance}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{org.joinedDate}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => onImpersonate(org)}
                          title="Switch to Account"
                          className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors border border-transparent hover:border-purple-100"
                        >
                          <LogIn size={16} />
                        </button>
                        <button 
                          onClick={() => { setSelectedOrganiser(org); setShowCreditModal(true); }}
                          title="Load Credits"
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-100"
                        >
                          <DollarSign size={16} />
                        </button>
                        <button 
                          onClick={() => openEditModal(org)}
                          title="Edit Details"
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Credit Load Modal */}
      {showCreditModal && selectedOrganiser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-in zoom-in-95">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Load Manual Credits</h3>
              <p className="text-sm text-slate-500 mb-4">Adding credits to <strong>{selectedOrganiser.companyName}</strong>.</p>
              
              <form onSubmit={handleCreditSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Amount</label>
                  <input 
                    autoFocus
                    type="number" 
                    value={creditAmount}
                    onChange={e => setCreditAmount(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 mt-1 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <button type="button" onClick={() => setShowCreditModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                  <button type="submit" className="px-4 py-2 text-sm bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700">Load Credits</button>
                </div>
              </form>
           </div>
        </div>
      )}

      {/* Create/Edit Organiser Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-slate-900">{selectedOrganiser ? 'Edit Organiser' : 'Add New Organiser'}</h3>
                 <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
              </div>
              
              <form onSubmit={handleSaveOrganiser} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Company Name</label>
                  <input 
                    required
                    value={formData.companyName}
                    onChange={e => setFormData({...formData, companyName: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">First Name</label>
                    <input 
                      required
                      value={formData.firstName}
                      onChange={e => setFormData({...formData, firstName: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last Name</label>
                    <input 
                      required
                      value={formData.lastName}
                      onChange={e => setFormData({...formData, lastName: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                  <input 
                    required
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none text-sm"
                  />
                </div>
                
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Account Status</label>
                   <select 
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value as any})}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none text-sm bg-white"
                   >
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                   </select>
                </div>

                {selectedOrganiser && (
                   <div className="pt-4 border-t border-slate-100">
                      <button type="button" onClick={handleResetPassword} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-purple-600 transition-colors">
                         <Lock size={14} /> Send Password Reset Email
                      </button>
                   </div>
                )}

                <div className="flex gap-2 justify-end pt-4">
                  <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                  <button type="submit" className="px-6 py-2 text-sm bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 shadow-lg shadow-slate-900/10">
                    {selectedOrganiser ? 'Save Changes' : 'Create Account'}
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
