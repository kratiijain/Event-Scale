
import { MOCK_EVENTS, MOCK_TRANSACTIONS, REGISTRATION_DATA, TICKET_SALES_DATA, MOCK_ATTENDEES, MOCK_ORGANISERS } from '../constants';
import { Event, CreditTransaction, Attendee, TransactionType, OrganiserAccount, RegistrationAgent } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory store for simulation within the session
let localEvents = [...MOCK_EVENTS];
let localAttendees = [...MOCK_ATTENDEES];

export const MockService = {
  getEvents: async (organiserId?: string): Promise<Event[]> => {
    await delay(600);
    if (organiserId) {
      return localEvents.filter(e => e.organiserId === organiserId);
    }
    return localEvents;
  },

  getTransactions: async (organiserId?: string): Promise<CreditTransaction[]> => {
    await delay(400);
    if (organiserId) {
      return MOCK_TRANSACTIONS.filter(t => t.organiserId === organiserId);
    }
    return [...MOCK_TRANSACTIONS];
  },

  getDashboardStats: async (organiserId: string) => {
    await delay(500);
    const events = localEvents.filter(e => e.organiserId === organiserId);
    const totalRevenue = events.reduce((acc, curr) => acc + curr.revenue, 0);
    // Recalculate registrations based on attendee list for accuracy during simulation
    const totalRegistrations = events.reduce((acc, curr) => {
        const count = localAttendees.filter(a => a.eventId === curr.id).length;
        return acc + count;
    }, 0);
    
    // Calculate balance from transaction ledger (immutable source of truth) for this organiser
    const organiserTx = MOCK_TRANSACTIONS.filter(t => t.organiserId === organiserId);
    const creditBalance = organiserTx.reduce((acc, curr) => acc + curr.amount, 0);

    return {
      totalEvents: events.length,
      totalRegistrations,
      totalRevenue,
      creditBalance,
      registrationTrend: REGISTRATION_DATA,
      ticketSales: TICKET_SALES_DATA
    };
  },

  getAttendees: async (): Promise<Attendee[]> => {
    await delay(300);
    return localAttendees;
  },

  purchaseCredits: async (amount: number, cost: string, organiserId: string = 'org_1'): Promise<CreditTransaction> => {
    await delay(1000); // Simulate payment processing
    const newTx: CreditTransaction = {
        id: `tx-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        type: TransactionType.PURCHASE, // Use imported enum value
        amount: amount,
        description: `Credit Bundle Purchase (${cost})`,
        organiserId
    };
    return newTx;
  },

  // --- MANUAL REGISTRATION & ATTENDEE MANAGEMENT ---

  addAttendee: async (attendee: Attendee): Promise<void> => {
    await delay(600);
    localAttendees = [attendee, ...localAttendees];
    
    // Update event stats
    localEvents = localEvents.map(e => {
        if (e.id === attendee.eventId) {
            return { ...e, registrations: e.registrations + 1 };
        }
        return e;
    });
  },

  updateAttendee: async (updatedAttendee: Attendee): Promise<void> => {
    await delay(400);
    localAttendees = localAttendees.map(a => a.id === updatedAttendee.id ? updatedAttendee : a);
  },

  deleteAttendee: async (attendeeId: string): Promise<void> => {
    await delay(400);
    const attendee = localAttendees.find(a => a.id === attendeeId);
    if (attendee) {
        localAttendees = localAttendees.filter(a => a.id !== attendeeId);
        // Update event stats
        localEvents = localEvents.map(e => {
            if (e.id === attendee.eventId) {
                return { ...e, registrations: Math.max(0, e.registrations - 1) };
            }
            return e;
        });
    }
  },

  // --- AGENT MANAGEMENT ---

  addAgent: async (eventIds: string[], agent: Omit<RegistrationAgent, 'id' | 'eventIds' | 'addedAt'>): Promise<RegistrationAgent> => {
    await delay(500);
    const newAgent: RegistrationAgent = {
        id: `agt-${Date.now()}`,
        eventIds,
        addedAt: new Date().toISOString(),
        ...agent
    };

    localEvents = localEvents.map(e => {
        if (eventIds.includes(e.id)) {
            return { ...e, agents: [...(e.agents || []), newAgent] };
        }
        return e;
    });

    return newAgent;
  },

  updateAgent: async (agentId: string, updates: Partial<RegistrationAgent>): Promise<void> => {
    await delay(400);
    
    // If eventIds are provided, we need to handle additions/removals
    const newEventIds = updates.eventIds;
    
    // Get current agent data to preserve non-updated fields if we need to add to new events
    const existingAgent = localEvents.flatMap(e => e.agents || []).find(a => a.id === agentId);
    const mergedAgent = existingAgent ? { ...existingAgent, ...updates } : null;

    if (!mergedAgent) return; // Should not happen

    localEvents = localEvents.map(e => {
        const agentInEvent = e.agents && e.agents.some(a => a.id === agentId);
        
        if (newEventIds) {
            // Should be in this event?
            if (newEventIds.includes(e.id)) {
                if (agentInEvent) {
                    // Update in place
                    return {
                        ...e,
                        agents: e.agents!.map(a => a.id === agentId ? mergedAgent : a)
                    };
                } else {
                    // Add to event
                    return {
                        ...e,
                        agents: [...(e.agents || []), mergedAgent]
                    };
                }
            } else {
                // Should NOT be in this event
                if (agentInEvent) {
                    return {
                        ...e,
                        agents: e.agents!.filter(a => a.id !== agentId)
                    };
                }
            }
        } else {
            // No changes to events, just update fields if present
            if (agentInEvent) {
                return {
                    ...e,
                    agents: e.agents!.map(a => a.id === agentId ? { ...a, ...updates } : a)
                };
            }
        }
        return e;
    });
  },

  deleteAgent: async (agentId: string): Promise<void> => {
    await delay(300);
    localEvents = localEvents.map(e => {
        if (e.agents) {
            return { ...e, agents: e.agents.filter(a => a.id !== agentId) };
        }
        return e;
    });
  },

  getAgentsForEvent: async (eventId: string): Promise<RegistrationAgent[]> => {
    await delay(300);
    const event = localEvents.find(e => e.id === eventId);
    return event?.agents || [];
  },

  // --- SUPER ADMIN METHODS ---

  getOrganisers: async (): Promise<OrganiserAccount[]> => {
    await delay(500);
    return [...MOCK_ORGANISERS];
  },

  addCreditsAdmin: async (organiserId: string, amount: number, description: string): Promise<CreditTransaction> => {
    await delay(800);
    return {
      id: `tx-admin-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: TransactionType.ADMIN_ADJUSTMENT,
      amount: amount,
      description: `Admin Load: ${description}`,
      organiserId
    };
  },

  updateOrganiser: async (id: string, updates: Partial<OrganiserAccount>): Promise<void> => {
    await delay(600);
    // In a real app, this would update the backend
    console.log(`Updated organiser ${id}`, updates);
  },

  createOrganiser: async (organiser: Omit<OrganiserAccount, 'id' | 'joinedDate' | 'lastLogin'>): Promise<OrganiserAccount> => {
    await delay(800);
    return {
      id: `org_${Date.now()}`,
      joinedDate: new Date().toISOString().split('T')[0],
      lastLogin: '',
      ...organiser
    };
  }
};
