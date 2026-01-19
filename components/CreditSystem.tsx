import React, { useState } from 'react';
import { CreditTransaction, TransactionType } from '../types';
import { CREDIT_PACKAGES } from '../constants';
import { CreditCard, CheckCircle, Shield, History, Plus } from 'lucide-react';

interface CreditSystemProps {
  balance: number;
  transactions: CreditTransaction[];
  onPurchase: (amount: number, cost: string) => void;
}

export const CreditSystem: React.FC<CreditSystemProps> = ({ balance, transactions, onPurchase }) => {
  const [activeTab, setActiveTab] = useState<'buy' | 'history'>('buy');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleBuy = async (pkg: typeof CREDIT_PACKAGES[0]) => {
    setProcessingId(pkg.id);
    await onPurchase(pkg.credits, pkg.price);
    setProcessingId(null);
    setActiveTab('history'); // Switch to history to show the new tx
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Credit System</h2>
          <p className="text-slate-500">Manage your registration credits.</p>
        </div>
        
        {/* Current Balance Display */}
        <div className="bg-slate-900 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-4">
          <div>
            <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">Current Balance</p>
            <p className="text-3xl font-bold">{balance} <span className="text-base font-normal text-slate-400">Credits</span></p>
          </div>
          <div className="h-10 w-10 bg-slate-700 rounded-full flex items-center justify-center">
            <Shield size={20} className="text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('buy')}
            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'buy' 
                ? 'border-primary-600 text-primary-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Purchase Credits
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'history' 
                ? 'border-primary-600 text-primary-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Transaction Ledger
          </button>
        </nav>
      </div>

      {/* Buy Credits Tab */}
      {activeTab === 'buy' && (
        <div className="animate-fade-in">
          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 text-sm flex items-start gap-3">
            <CreditCard size={18} className="mt-0.5 shrink-0" />
            <div>
              <strong>How Credits Work:</strong> 1 Credit = 1 Registration. Credits are deducted automatically when an attendee registers. 
              Credits never expire.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {CREDIT_PACKAGES.map((pkg) => (
              <div key={pkg.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Shield size={100} /> 
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{pkg.credits} Credits</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">{pkg.price}</span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{pkg.costPerCredit} per credit</p>

                <ul className="mt-6 space-y-3 mb-8">
                  <li className="flex items-center text-sm text-slate-600">
                    <CheckCircle size={16} className="mr-2 text-emerald-500" />
                    Never expire
                  </li>
                  <li className="flex items-center text-sm text-slate-600">
                    <CheckCircle size={16} className="mr-2 text-emerald-500" />
                    Instant allocation
                  </li>
                  <li className="flex items-center text-sm text-slate-600">
                    <CheckCircle size={16} className="mr-2 text-emerald-500" />
                    Full audit log
                  </li>
                </ul>

                <button
                  onClick={() => handleBuy(pkg)}
                  disabled={processingId !== null}
                  className={`w-full py-2.5 rounded-lg font-medium transition-all flex justify-center items-center gap-2
                    ${processingId === pkg.id 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                      : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95'}
                  `}
                >
                  {processingId === pkg.id ? (
                    <span className="animate-spin h-5 w-5 border-2 border-slate-400 border-t-transparent rounded-full"></span>
                  ) : (
                    <>
                      <Plus size={18} /> Buy Bundle
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transaction Ledger Tab */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
             <h3 className="font-semibold text-slate-900 flex items-center gap-2">
               <History size={18} />
               Immutable Ledger
             </h3>
             <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded">Read Only</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Transaction ID</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.slice().reverse().map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">{tx.date}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">{tx.id}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize
                        ${tx.type === TransactionType.PURCHASE || tx.type === TransactionType.BONUS 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-red-100 text-red-700'}
                      `}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-900">{tx.description}</td>
                    <td className={`px-6 py-4 font-bold text-right ${tx.amount > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
