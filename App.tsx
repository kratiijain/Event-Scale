
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { EventList } from './components/EventList';
import { EventDashboard } from './components/EventDashboard';
import { CreditSystem } from './components/CreditSystem';
import { RegistrantList } from './components/RegistrantList';
import { GlobalAgentManager } from './components/GlobalAgentManager';
import { RegistrationSimulator } from './components/RegistrationSimulator';
import { CreateEvent } from './components/CreateEvent';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { AgentDashboard } from './components/AgentDashboard';
import { AuthScreen } from './components/AuthScreen';
import { UserPortal } from './components/UserPortal';
import { MockService } from './services/mockService';
import { 
  Event, OrganiserStats, CreditTransaction, AnalyticsDataPoint, 
  Attendee, UserProfile, EventStatus, OrganiserAccount, AuthSession, SystemRole 
} from './types';
import { MOCK_USERS, MOCK_ORGANISERS } from './constants';
import { ArrowRight } from 'lucide-react';

function App() {
  // --- AUTHENTICATION STATE ---
  const [session, setSession] = useState<AuthSession>({
    isAuthenticated: false,
    role: null,
    user: null
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // --- DATA STATE ---
  const [loading, setLoading] = useState(true);
  const [activeOrganiserId, setActiveOrganiserId] = useState<string>('org_1'); // Default fallback
  
  // Super Admin State
  const [impersonatingOrg, setImpersonatingOrg] = useState<OrganiserAccount | null>(null);
  const [organisers, setOrganisers] = useState<OrganiserAccount[]>([]);
  
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState<OrganiserStats | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [users, setUsers] = useState<UserProfile[]>(MOCK_USERS);
  
  // View State
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  // Analytics State
  const [regData, setRegData] = useState<AnalyticsDataPoint[]>([]);
  const [ticketData, setTicketData] = useState<AnalyticsDataPoint[]>([]);

  // Warning State
  const [warningDismissedUntil, setWarningDismissedUntil] = useState<number>(() => {
    const saved = localStorage.getItem('creditWarningDismissedUntil');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showCreditWarning, setShowCreditWarning] = useState(false);
  const [creditDeficit, setCreditDeficit] = useState(0);

  // --- AUTHENTICATION LOGIC ---

  const handleLogin = async (role: SystemRole, email: string, password?: string) => {
    setAuthLoading(true);
    setAuthError(null);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      if (role === 'user') {
        // Mock User Login
        const user = MOCK_USERS.find(u => u.email === email);
        if (user) {
          setSession({ isAuthenticated: true, role: 'user', user });
          setAuthLoading(false);
          return;
        }
        // Fallback for demo if not found in mock list but format is valid
        if (email.includes('@')) {
           const demoUser: UserProfile = { ...MOCK_USERS[0], email, firstName: 'Demo', lastName: 'User' };
           setSession({ isAuthenticated: true, role: 'user', user: demoUser });
           setAuthLoading(false);
           return;
        }
      } 
      else if (role === 'organiser') {
        const org = MOCK_ORGANISERS.find(o => o.email === email);
        if (org) {
          setSession({ isAuthenticated: true, role: 'organiser', user: org });
          setActiveOrganiserId(org.id);
          setAuthLoading(false);
          return;
        }
      } 
      else if (role === 'super_admin') {
        if (email === 'admin@eventscale.saas' && password === 'admin123') {
           setSession({ isAuthenticated: true, role: 'super_admin', user: { name: 'Super Admin' } });
           setAuthLoading(false);
           return;
        }
      } 
      else if (role === 'agent') {
        // Find agent in events (flattening logic)
        // For demo, we just check if email contains 'agent'
        if (email.includes('agent')) {
           // Find mock agent or create placeholder
           setSession({ isAuthenticated: true, role: 'agent', user: { name: 'Demo Agent', email } });
           setAuthLoading(false);
           return;
        }
      }

      setAuthError('Invalid credentials. Please try again.');
    } catch (e) {
      setAuthError('An unexpected error occurred.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setSession({ isAuthenticated: false, role: null, user: null });
    setImpersonatingOrg(null);
    setCurrentView('dashboard');
    setSelectedEvent(null);
    setEvents([]); // Clear sensitive data
  };

  // --- DATA FETCHING ---

  // Fetch Data based on active organiser (or all data if needed)
  const fetchData = async (orgId: string) => {
    setLoading(true);
    try {
      // Determine what to fetch based on role
      const isAgent = session.role === 'agent';
      const isSuper = session.role === 'super_admin';
      const isUser = session.role === 'user';
      
      // If user is just a standard user, they need public events
      if (isUser) {
        const allEvents = await MockService.getEvents(); // Fetch all
        setEvents(allEvents);
        const myAtt = await MockService.getAttendees();
        setAttendees(myAtt); // Needed to filter my registrations
        setLoading(false);
        return;
      }

      // Organiser / Agent / Super Admin Fetch Flow
      const targetOrgId = isSuper && !impersonatingOrg ? undefined : orgId;

      const [eventsData, txData, dashboardData, attendeeData, organiserData] = await Promise.all([
        MockService.getEvents(targetOrgId),
        MockService.getTransactions(targetOrgId),
        // If super admin (not impersonating), we mock aggregate stats
        isSuper && !impersonatingOrg ? Promise.resolve({ 
            totalEvents: 0, totalRegistrations: 0, totalRevenue: 0, creditBalance: 0, 
            registrationTrend: [], ticketSales: [] 
        }) : MockService.getDashboardStats(orgId),
        MockService.getAttendees(),
        MockService.getOrganisers() 
      ]);

      setEvents(eventsData);
      setTransactions(txData);
      
      if (dashboardData) {
        setStats({
          totalEvents: dashboardData.totalEvents,
          totalRegistrations: dashboardData.totalRegistrations,
          totalRevenue: dashboardData.totalRevenue,
          creditBalance: dashboardData.creditBalance
        });
        setRegData(dashboardData.registrationTrend);
        setTicketData(dashboardData.ticketSales);
      }
      
      setAttendees(attendeeData);
      setOrganisers(organiserData);

    } catch (err) {
      console.error("Failed to fetch initial data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session.isAuthenticated) {
      fetchData(activeOrganiserId);
    }
  }, [activeOrganiserId, session.isAuthenticated, session.role, impersonatingOrg]);

  // Credit Warning Logic (Only for Organisers)
  useEffect(() => {
    if (!stats || session.role !== 'organiser') return;

    const checkCreditHealth = () => {
      const liveEvents = events.filter(e => e.status === EventStatus.LIVE);
      const potentialLiability = liveEvents.reduce((acc, e) => {
        const remainingCapacity = Math.max(0, e.capacity - e.registrations);
        return acc + remainingCapacity;
      }, 0);

      const currentBalance = stats.creditBalance;
      const deficit = potentialLiability - currentBalance;
      
      setCreditDeficit(deficit);
      const isSnoozed = Date.now() < warningDismissedUntil;
      
      if (deficit > 0 && !isSnoozed) {
        setShowCreditWarning(true);
      } else {
        setShowCreditWarning(false);
      }
    };

    checkCreditHealth();
    const interval = setInterval(checkCreditHealth, 60000);
    return () => clearInterval(interval);

  }, [events, stats, warningDismissedUntil, session.role]);

  // --- HANDLERS ---

  const handleDismissWarning = () => {
    const nextTime = Date.now() + 15 * 60 * 1000;
    setWarningDismissedUntil(nextTime);
    localStorage.setItem('creditWarningDismissedUntil', nextTime.toString());
    setShowCreditWarning(false);
  };

  const handleCreditPurchase = async (amount: number, cost: string) => {
    const newTx = await MockService.purchaseCredits(amount, cost, activeOrganiserId);
    setTransactions(prev => [...prev, newTx]);
    setStats(prev => prev ? ({ ...prev, creditBalance: prev.creditBalance + amount }) : null);
  };

  const handleViewEventDashboard = (event: Event) => {
    setSelectedEvent(event);
    setCurrentView('event-dashboard');
  };

  const handleEventUpdate = (updatedEvent: Event) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
    if (selectedEvent && selectedEvent.id === updatedEvent.id) {
        setSelectedEvent(updatedEvent);
    }
  };

  const handleSaveProfile = (newProfile: UserProfile) => {
    setUsers(prev => [newProfile, ...prev]);
    // If logged in as user, update session user
    if (session.role === 'user') {
      setSession(prev => ({ ...prev, user: newProfile }));
    }
  };

  const handleUpdateUserProfile = (updatedUser: UserProfile) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setSession(prev => ({ ...prev, user: updatedUser }));
  };

  const handleCreateEvent = (newEvent: Event) => {
    const eventWithOrg = { ...newEvent, organiserId: activeOrganiserId };
    setEvents(prev => [eventWithOrg, ...prev]);
    setCurrentView('events');
  };

  // Super Admin Handlers
  const handleImpersonate = (org: OrganiserAccount) => {
    setImpersonatingOrg(org);
    setActiveOrganiserId(org.id);
    // Role stays super_admin but UI adapts or we temporarily switch roles
    // For Layout clarity, we can keep role super_admin but Layout sees impersonatingOrgName
    setCurrentView('dashboard');
  };

  const handleStopImpersonating = () => {
    setImpersonatingOrg(null);
    // Reset to default
    setActiveOrganiserId('org_1'); 
    setCurrentView('super-admin');
  };

  const handleAdminAddCredits = async (orgId: string, amount: number) => {
    await MockService.addCreditsAdmin(orgId, amount, 'Manual Adjustment');
    const updatedOrganisers = await MockService.getOrganisers();
    setOrganisers(updatedOrganisers);
    if (orgId === activeOrganiserId) {
        fetchData(activeOrganiserId);
    }
  };

  const handleUpdateOrganiser = async (id: string, updates: Partial<OrganiserAccount>) => {
    await MockService.updateOrganiser(id, updates);
    const updatedOrganisers = await MockService.getOrganisers();
    setOrganisers(updatedOrganisers);
  };

  const handleCreateOrganiser = async (data: any) => {
    await MockService.createOrganiser(data);
    const updatedOrganisers = await MockService.getOrganisers();
    setOrganisers(updatedOrganisers);
  };

  // --- RENDERING LOGIC ---

  if (!session.isAuthenticated) {
    return <AuthScreen onLogin={handleLogin} isLoading={authLoading} error={authError} />;
  }

  // 1. User Portal View
  if (session.role === 'user') {
    if (currentView === 'register-simulator') {
      return (
        <div className="min-h-screen bg-slate-50 py-8">
           <button onClick={() => setCurrentView('browse')} className="fixed top-4 left-4 z-50 bg-white p-2 rounded-full shadow-md hover:bg-slate-50">
             <ArrowRight className="rotate-180" />
           </button>
           <RegistrationSimulator 
              events={selectedEvent ? [selectedEvent] : events} 
              onSaveProfile={handleSaveProfile} 
           />
        </div>
      );
    }
    return (
      <UserPortal 
        user={session.user}
        events={events}
        myRegistrations={attendees.filter(a => a.email === session.user.email)} // Simple mock filter
        onLogout={handleLogout}
        onSelectEvent={(e) => { setSelectedEvent(e); setCurrentView('register-simulator'); }}
        onUpdateProfile={handleUpdateUserProfile}
      />
    );
  }

  // 2. Agent Portal View
  if (session.role === 'agent') {
      return (
          <AgentDashboard 
              events={events}
              loading={loading}
              onLogout={handleLogout}
              onUpdateEvent={handleEventUpdate}
              allAttendees={attendees}
          />
      );
  }

  // 3. Organiser & Super Admin Views (Wrapped in Layout)
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard stats={stats} regData={regData} ticketData={ticketData} loading={loading} />;
      case 'events':
        return (
          <EventList 
            events={events} 
            loading={loading} 
            onViewDashboard={handleViewEventDashboard}
            onCreateRequest={() => setCurrentView('create-event')}
          />
        );
      case 'create-event':
        return (
          <CreateEvent 
            onBack={() => setCurrentView('events')}
            onSave={handleCreateEvent}
          />
        );
      case 'registrants':
        return <RegistrantList users={users} loading={loading} />;
      case 'agents':
        return <GlobalAgentManager events={events} onUpdate={() => fetchData(activeOrganiserId)} />;
      case 'event-dashboard':
        return selectedEvent ? (
          <EventDashboard 
             event={selectedEvent} 
             allAttendees={attendees}
             events={events}
             onBack={() => setCurrentView('events')}
             onUpdateEvent={handleEventUpdate}
          />
        ) : (
          <div className="p-8 text-center text-slate-500">No event selected.</div>
        );
      case 'credits':
        return <CreditSystem 
                  balance={stats?.creditBalance || 0} 
                  transactions={transactions} 
                  onPurchase={handleCreditPurchase} 
               />;
      case 'demo-registration':
        return <RegistrationSimulator events={events} onSaveProfile={handleSaveProfile} />;
      case 'settings':
        return <div className="p-10 text-center text-slate-500">Settings and White-label configuration (Coming Soon)</div>;
      case 'super-admin':
        return session.role === 'super_admin' ? (
            <SuperAdminDashboard 
                organisers={organisers} 
                loading={loading}
                onImpersonate={handleImpersonate}
                onAddCredits={handleAdminAddCredits}
                onUpdateOrganiser={handleUpdateOrganiser}
                onCreateOrganiser={handleCreateOrganiser}
            />
        ) : <div>Access Denied</div>;
      default:
        return <Dashboard stats={stats} regData={regData} ticketData={ticketData} loading={loading} />;
    }
  };

  return (
    <Layout 
      activeView={currentView} 
      onChangeView={(view) => {
        if (view === 'sign-out') {
           handleLogout();
        } else {
          setSelectedEvent(null);
          setCurrentView(view);
        }
      }}
      creditBalance={stats?.creditBalance || 0}
      impersonatingOrgName={impersonatingOrg?.companyName}
      onStopImpersonating={handleStopImpersonating}
      organiserName={impersonatingOrg ? impersonatingOrg.companyName : (session.user?.companyName || 'Organiser')}
      creditWarning={{
        show: showCreditWarning,
        deficit: creditDeficit,
        onDismiss: handleDismissWarning
      }}
    >
      {renderContent()}
    </Layout>
  );
}

export default App;
