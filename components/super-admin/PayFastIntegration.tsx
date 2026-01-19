
import React, { useState } from 'react';
import { Shield, CheckCircle, AlertTriangle, Activity, Lock, Globe, Server } from 'lucide-react';
import { pingPayFastApi } from '../../utils/payfast';

export const PayFastIntegration: React.FC = () => {
  const [config, setConfig] = useState({
    merchantId: '',
    passphrase: '',
    isSandbox: true
  });
  
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [apiResponse, setApiResponse] = useState<any>(null);

  const handlePing = async () => {
    setTestStatus('testing');
    setApiResponse(null);
    try {
      const response = await pingPayFastApi(config.merchantId, config.passphrase, config.isSandbox);
      setApiResponse(response);
      if (response.code === 200) {
        setTestStatus('success');
      } else {
        setTestStatus('error');
      }
    } catch (e) {
      setTestStatus('error');
      setApiResponse({ code: 500, status: 'error', message: 'Network Failure' });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
      <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 text-white p-2 rounded-lg">
            <span className="font-bold text-xs tracking-tighter">PF</span>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">PayFast Integration</h3>
            <p className="text-xs text-slate-500">Configure payment gateway for credit purchases.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${config.isSandbox ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
             {config.isSandbox ? 'Sandbox Mode' : 'Live Mode'}
           </span>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Configuration Form */}
        <div className="space-y-6">
           <div className="space-y-4">
              <div className="space-y-1.5">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Shield size={14} /> Merchant ID
                 </label>
                 <input 
                    type="text"
                    value={config.merchantId}
                    onChange={(e) => setConfig({...config, merchantId: e.target.value})}
                    placeholder="10000100"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none font-mono text-sm"
                 />
                 <p className="text-[10px] text-slate-400">Found on your PayFast dashboard settings page.</p>
              </div>

              <div className="space-y-1.5">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Lock size={14} /> Security Passphrase
                 </label>
                 <input 
                    type="password"
                    value={config.passphrase}
                    onChange={(e) => setConfig({...config, passphrase: e.target.value})}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none font-mono text-sm"
                 />
                 <p className="text-[10px] text-slate-400">
                    Required for API signature generation (salt). Ensure this matches your PayFast account.
                 </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={config.isSandbox}
                      onChange={(e) => setConfig({...config, isSandbox: e.target.checked})}
                      className="rounded text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-slate-700">Use Sandbox Environment</span>
                 </label>
              </div>
           </div>

           <div className="pt-6 border-t border-slate-100 flex gap-3">
              <button className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                 Save Configuration
              </button>
              <button 
                onClick={handlePing}
                disabled={testStatus === 'testing'}
                className="px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors flex items-center gap-2"
              >
                 {testStatus === 'testing' ? (
                    <span className="animate-spin h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full"></span>
                 ) : (
                    <Activity size={16} />
                 )}
                 Test Connection (Ping)
              </button>
           </div>
        </div>

        {/* Documentation & Status */}
        <div className="space-y-6">
           <div className="bg-slate-900 rounded-xl p-6 text-slate-300 font-mono text-xs overflow-hidden relative">
              <div className="absolute top-0 right-0 px-3 py-1 bg-slate-800 text-slate-400 rounded-bl-xl text-[10px] font-bold uppercase">
                 API Response Output
              </div>
              <div className="space-y-2 mt-2">
                 <div className="flex gap-2">
                    <span className="text-purple-400">GET</span>
                    <span className="text-emerald-400">{config.isSandbox ? 'https://sandbox.payfast.co.za' : 'https://api.payfast.co.za'}/ping</span>
                 </div>
                 {apiResponse ? (
                    <pre className="text-blue-300 bg-slate-950/50 p-3 rounded-lg overflow-x-auto border border-slate-800">
                        {JSON.stringify(apiResponse, null, 2)}
                    </pre>
                 ) : (
                    <div className="text-slate-600 italic p-4 border border-dashed border-slate-800 rounded-lg text-center">
                       Click "Test Connection" to see API handshake result.
                    </div>
                 )}
              </div>
           </div>

           <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <h4 className="text-blue-900 font-bold text-sm mb-2 flex items-center gap-2">
                 <Globe size={14} /> IP Whitelisting Required
              </h4>
              <p className="text-blue-800 text-xs leading-relaxed">
                 Please ensure the server IP address is whitelisted in your PayFast merchant account settings under <strong>Settings &gt; Developer Settings</strong>. 
                 Without this, API requests will return 401 Unauthorized.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};
