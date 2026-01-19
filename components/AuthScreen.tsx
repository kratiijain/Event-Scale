
import React, { useState } from 'react';
import { SystemRole } from '../types';
import { 
  User, Shield, Briefcase, Lock, ArrowRight, Eye, EyeOff, 
  LayoutDashboard, QrCode, UserCircle, ShieldCheck 
} from 'lucide-react';

interface AuthScreenProps {
  onLogin: (role: SystemRole, email: string, password?: string) => void;
  isLoading?: boolean;
  error?: string | null;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, isLoading, error }) => {
  const [activeRole, setActiveRole] = useState<SystemRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(activeRole, email, password);
  };

  const getRoleIcon = (role: SystemRole) => {
    switch (role) {
      case 'user': return <UserCircle size={24} />;
      case 'agent': return <QrCode size={24} />;
      case 'organiser': return <LayoutDashboard size={24} />;
      case 'super_admin': return <ShieldCheck size={24} />;
    }
  };

  const getRoleTitle = (role: SystemRole) => {
    switch (role) {
      case 'user': return 'Event Attendee';
      case 'agent': return 'Check-in Agent';
      case 'organiser': return 'Event Organiser';
      case 'super_admin': return 'Super Admin';
    }
  };

  const getRoleDescription = (role: SystemRole) => {
    switch (role) {
      case 'user': return 'Log in to view your tickets, profile, and available events.';
      case 'agent': return 'Access your assigned events to manage check-ins and guests.';
      case 'organiser': return 'Manage your events, sales, registrations, and credits.';
      case 'super_admin': return 'System-wide control and organiser management.';
    }
  };

  // Pre-fill logic for demo purposes
  const prefillDemo = () => {
    if (activeRole === 'user') {
      setEmail('john@example.com');
    } else if (activeRole === 'organiser') {
      setEmail('alice@acme.com');
    } else if (activeRole === 'super_admin') {
      setEmail('admin@eventscale.saas');
      setPassword('admin123');
    } else if (activeRole === 'agent') {
      setEmail('agent@example.com'); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center animate-in fade-in slide-in-from-top-4">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-primary-500/30 mx-auto mb-4">
          E
        </div>
        <h1 className="text-3xl font-heading font-bold text-slate-900">EventScale</h1>
        <p className="text-slate-500">Enterprise Event Management Platform</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden w-full max-w-4xl grid grid-cols-1 md:grid-cols-5 min-h-[500px] animate-in zoom-in-95 duration-300">
        
        {/* Role Selection Sidebar */}
        <div className="md:col-span-2 bg-slate-50 border-r border-slate-100 p-2 flex flex-col gap-2">
          <div className="p-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Select Portal</div>
          
          {(['user', 'agent', 'organiser', 'super_admin'] as SystemRole[]).map((role) => (
            <button
              key={role}
              onClick={() => { setActiveRole(role); setEmail(''); setPassword(''); }}
              className={`flex items-center gap-3 p-4 rounded-xl text-left transition-all duration-200
                ${activeRole === role 
                  ? 'bg-white shadow-md ring-1 ring-slate-100' 
                  : 'hover:bg-white/60 hover:shadow-sm text-slate-500'}
              `}
            >
              <div className={`p-2 rounded-lg ${activeRole === role ? 'bg-primary-50 text-primary-600' : 'bg-slate-200 text-slate-400'}`}>
                {getRoleIcon(role)}
              </div>
              <div>
                <div className={`font-bold text-sm ${activeRole === role ? 'text-slate-900' : 'text-slate-600'}`}>
                  {getRoleTitle(role)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 capitalize">{role.replace('_', ' ')}</div>
              </div>
              {activeRole === role && <ArrowRight size={14} className="ml-auto text-primary-500" />}
            </button>
          ))}
        </div>

        {/* Login Form Area */}
        <div className="md:col-span-3 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-2xl font-bold font-heading text-slate-900 mb-2">{getRoleTitle(activeRole)} Login</h2>
            <p className="text-slate-500 text-sm">{getRoleDescription(activeRole)}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase">
                {activeRole === 'agent' ? 'Password or Access Code' : 'Password'}
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  required={activeRole !== 'user'} // Optional for user demo flow if needed, but good practice to require
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                  placeholder="••••••••"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-xs text-red-600 font-medium animate-in slide-in-from-left-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? 'Authenticating...' : 'Sign In'}
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button 
              type="button" 
              onClick={prefillDemo}
              className="text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline"
            >
              Prefill Demo Credentials
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-xs text-slate-400">
        &copy; {new Date().getFullYear()} EventScale SaaS Platform. All rights reserved.
      </p>
    </div>
  );
};
