
import React, { useState } from 'react';
import { 
  LayoutDashboard, Calendar, Users, CreditCard, Settings, 
  LogOut, Bell, Menu, ChevronRight, UserCheck, PlayCircle,
  PanelLeftClose, PanelLeftOpen, Shield, ShieldAlert, ScanLine, Briefcase,
  AlertTriangle, X, ArrowRight
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onChangeView: (view: string) => void;
  creditBalance: number;
  impersonatingOrgName?: string | null;
  onStopImpersonating?: () => void;
  organiserName: string;
  onSwitchToAgent?: () => void;
  creditWarning?: {
    show: boolean;
    deficit: number;
    onDismiss: () => void;
  };
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, activeView, onChangeView, creditBalance, 
  impersonatingOrgName, onStopImpersonating, organiserName, onSwitchToAgent,
  creditWarning
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const NavItem = ({ view, icon: Icon, label, className = '' }: { view: string, icon: any, label: string, className?: string }) => {
    const isActive = activeView === view;
    
    return (
      <button
        onClick={() => {
          onChangeView(view);
          if (window.innerWidth < 1024) setIsMobileOpen(false);
        }}
        // Tooltip for collapsed state
        title={isCollapsed ? label : ''}
        className={`w-full flex items-center rounded-lg text-sm font-medium transition-all duration-200 mb-1 group
          ${isCollapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5 gap-3'}
          ${isActive 
            ? 'bg-white/20 text-white shadow-sm' 
            : 'text-blue-100 hover:bg-white/10 hover:text-white'}
          ${className}
        `}
      >
        <div className={`flex items-center justify-center ${isCollapsed ? 'w-10 h-6' : ''}`}>
          <Icon size={isCollapsed ? 22 : 18} className={`shrink-0 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        </div>
        
        {!isCollapsed && (
          <span className="truncate flex-1 text-left animate-in fade-in slide-in-from-left-2 duration-300">
            {label}
          </span>
        )}
        
        {!isCollapsed && isActive && (
          <ChevronRight size={14} className="ml-auto opacity-50 animate-in fade-in duration-500" />
        )}
      </button>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Overlay for Mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-30 bg-[#2778BA] transition-all duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 lg:static lg:inset-0
        ${isCollapsed ? 'lg:w-[72px]' : 'lg:w-64'}
        `}
      >
        {/* Logo & Toggle Section */}
        <div className={`h-16 flex items-center border-b border-white/10 transition-all duration-300 ${isCollapsed ? 'px-0 justify-center' : 'px-6 justify-between'}`}>
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[#2778BA] font-bold shrink-0 shadow-sm">
              E
            </div>
            {!isCollapsed && (
              <span className="font-heading font-bold text-xl text-white tracking-tight whitespace-nowrap animate-in fade-in duration-500">
                EventScale
              </span>
            )}
          </div>
          
          {/* Desktop Toggle Button */}
          {!isCollapsed && (
            <button 
              onClick={() => setIsCollapsed(true)}
              className="hidden lg:flex p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-all animate-in fade-in"
              title="Collapse Sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          )}
        </div>

        {/* Navigation Content */}
        <div className="p-3 flex flex-col h-[calc(100vh-64px)] justify-between">
          <nav className="mt-2">
            {isCollapsed && (
              <button 
                onClick={() => setIsCollapsed(false)}
                className="hidden lg:flex w-full items-center justify-center p-2.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-all mb-4"
                title="Expand Sidebar"
              >
                <PanelLeftOpen size={22} />
              </button>
            )}

            {!isCollapsed && (
              <div className="px-3 mb-2 text-[10px] font-bold text-blue-200 uppercase tracking-widest animate-in fade-in duration-300">
                Management
              </div>
            )}
            <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
            <NavItem view="events" icon={Calendar} label="Events" />
            <NavItem view="registrants" icon={UserCheck} label="Registrants" />
            <NavItem view="agents" icon={Briefcase} label="Agents" />
            <NavItem view="credits" icon={CreditCard} label="Billing & Credits" />
            
            <div className={`my-4 border-t border-white/10 ${isCollapsed ? 'mx-2' : 'mx-3'}`}></div>
            
            {!isCollapsed && (
              <div className="px-3 mb-2 text-[10px] font-bold text-blue-200 uppercase tracking-widest animate-in fade-in duration-300">
                Simulation
              </div>
            )}
            <NavItem view="demo-registration" icon={PlayCircle} label="Reg Simulator" />
            
            {onSwitchToAgent && (
              <button onClick={onSwitchToAgent} className={`w-full flex items-center rounded-lg text-sm font-medium transition-all duration-200 mb-1 group px-3 py-2.5 gap-3 text-blue-100 hover:bg-white/10 hover:text-white`}>
                  <div className={`flex items-center justify-center ${isCollapsed ? 'w-10 h-6' : ''}`}>
                      <ScanLine size={isCollapsed ? 22 : 18} className="shrink-0 group-hover:scale-110 transition-transform" />
                  </div>
                  {!isCollapsed && <span className="truncate flex-1 text-left animate-in fade-in">Switch to Agent</span>}
              </button>
            )}

            {!isCollapsed && (
              <div className="px-3 mt-6 mb-2 text-[10px] font-bold text-blue-200 uppercase tracking-widest animate-in fade-in duration-300">
                System
              </div>
            )}
            <NavItem view="settings" icon={Settings} label="Settings" />
            
            {/* Super Admin Link - Only visible for demo purposes */}
            <div className={`mt-4 border-t border-white/10 pt-2 ${isCollapsed ? 'mx-2' : 'mx-3'}`}></div>
            <NavItem 
              view="super-admin" 
              icon={Shield} 
              label="Super Admin" 
              className={activeView === 'super-admin' ? 'bg-white/20 text-white' : 'text-blue-100 hover:text-white hover:bg-white/10'}
            />
          </nav>

          <div className="space-y-1">
             <div className="border-t border-white/10 pt-2">
                <button 
                  onClick={() => onChangeView('sign-out')}
                  className={`flex items-center text-sm font-medium text-blue-100 hover:text-white w-full transition-all p-2.5 rounded-lg hover:bg-white/10
                  ${isCollapsed ? 'justify-center' : 'gap-3 px-3'}
                `}>
                  <LogOut size={18} />
                  {!isCollapsed && <span>Sign Out</span>}
                </button>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 flex flex-col shrink-0 relative z-20">
          
          {/* Impersonation Banner */}
          {impersonatingOrgName && (
             <div className="bg-purple-600 text-white px-4 py-2 flex items-center justify-between text-sm animate-in slide-in-from-top duration-300">
                <div className="flex items-center gap-2">
                   <ShieldAlert size={16} className="text-purple-200" />
                   <span>Viewing as <strong>{impersonatingOrgName}</strong>. You have full control of this account.</span>
                </div>
                <button 
                  onClick={onStopImpersonating}
                  className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-bold transition-colors"
                >
                  Exit Switch
                </button>
             </div>
          )}

          <div className="h-16 flex items-center justify-between px-4 lg:px-8">
            <button 
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
                <Menu size={20} />
            </button>

            <div className="flex items-center gap-4 ml-auto">
                <div 
                    onClick={() => onChangeView('credits')}
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full cursor-pointer transition-colors"
                >
                    <div className={`w-2 h-2 rounded-full ${creditBalance < 20 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                    <span className="text-xs font-semibold text-slate-700">{creditBalance} Credits</span>
                </div>

                <button className="p-2 text-slate-400 hover:text-slate-600 relative">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                </button>
                
                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="text-right hidden md:block">
                    <p className="text-sm font-semibold text-slate-900 leading-tight">{organiserName}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Organiser Account</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-slate-100 p-0.5 border border-slate-200 overflow-hidden shadow-sm">
                    <img 
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(organiserName)}&background=e0e7ff&color=4f46e5&bold=true`} 
                    alt="User" 
                    className="w-full h-full rounded-lg object-cover"
                    />
                </div>
                </div>
            </div>
          </div>
        </header>

        {/* Site Wide Alerts */}
        {creditWarning?.show && (
          <div className="bg-amber-50 border-b border-amber-200 p-3 sm:p-4 animate-in slide-in-from-top-2 duration-300 relative z-10 shadow-sm">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-4">
              <div className="flex gap-3">
                <div className="p-2 bg-amber-100 rounded-full shrink-0 h-fit">
                  <AlertTriangle className="text-amber-600" size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-900">Insufficient Credit Balance</h3>
                  <p className="text-xs sm:text-sm text-amber-800 mt-0.5 leading-snug">
                    You have <span className="font-bold">{creditWarning.deficit}</span> more potential registrations than your current balance covers.
                    Future registrations may be blocked if your balance reaches zero.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto pl-11 sm:pl-0">
                <button 
                  onClick={() => onChangeView('credits')}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm whitespace-nowrap"
                >
                  Top Up Now <ArrowRight size={14} />
                </button>
                <button 
                  onClick={creditWarning.onDismiss}
                  className="p-1.5 text-amber-700 hover:bg-amber-100 rounded-lg transition-colors"
                  title="Dismiss for 15 minutes"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className={`mx-auto p-4 lg:p-8 transition-all duration-300 ${isCollapsed ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
