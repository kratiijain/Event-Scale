
import { Event, EventStatus, CreditTransaction, TransactionType, AnalyticsDataPoint, Attendee, UserProfile, SAProvince, FormField, OrganiserAccount } from './types';

export const PROVINCES = Object.values(SAProvince);

// System Fields Definition based on requirements
// These are the "Standard Fields" available to be toggled
export const SYSTEM_FIELD_DEFINITIONS: Omit<FormField, 'id'>[] = [
  { type: 'text', label: 'First Name', required: true, systemKey: 'firstName', placeholder: 'e.g. John' },
  { type: 'text', label: 'Last Name / Surname', required: true, systemKey: 'lastName', placeholder: 'e.g. Doe' },
  { type: 'date', label: 'Date of Birth', required: true, systemKey: 'dob', helpText: 'Used to calculate age' },
  { type: 'email', label: 'Email Address', required: true, systemKey: 'email', placeholder: 'name@example.com', helpText: 'We verify this is a valid email address' },
  { type: 'phone', label: 'Mobile Number', required: true, systemKey: 'mobile', placeholder: '+27', helpText: '10 digit number with international prefix (e.g. +27)' },
  { type: 'province', label: 'Province', required: true, systemKey: 'province', options: PROVINCES, placeholder: 'Select Province' },
  { type: 'city', label: 'City / Town', required: true, systemKey: 'city', placeholder: 'e.g. Cape Town' },
];

export const MOCK_ORGANISERS: OrganiserAccount[] = [
  {
    id: 'org_1',
    companyName: 'Acme Events',
    firstName: 'Alice',
    lastName: 'Admin',
    email: 'alice@acme.com',
    status: 'active',
    creditBalance: 15,
    joinedDate: '2024-01-15',
    lastLogin: '2024-10-25T09:00:00Z'
  },
  {
    id: 'org_2',
    companyName: 'Festival Kings',
    firstName: 'Bob',
    lastName: 'Builder',
    email: 'bob@festivalkings.co.za',
    status: 'active',
    creditBalance: 2500,
    joinedDate: '2024-03-10',
    lastLogin: '2024-10-24T14:30:00Z'
  },
  {
    id: 'org_3',
    companyName: 'Corporate Connect',
    firstName: 'Charlie',
    lastName: 'Consultant',
    email: 'charlie@corpconnect.net',
    status: 'suspended',
    creditBalance: 0,
    joinedDate: '2024-05-20',
    lastLogin: '2024-09-15T08:00:00Z'
  }
];

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'u1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    dob: '1990-05-15',
    mobile: '+27 82 123 4567',
    province: SAProvince.WESTERN_CAPE,
    city: 'Cape Town',
    createdAt: '2024-01-10',
    additionalInfo: [
      { fieldId: 'shoe_brand', label: 'Preferred Shoe Brand', value: 'Nike' },
      { fieldId: 'club', label: 'Running Club', value: 'Atlantic Athletic' }
    ]
  },
  {
    id: 'u2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    dob: '1985-11-22',
    mobile: '+27 83 987 6543',
    province: SAProvince.GAUTENG,
    city: 'Johannesburg',
    createdAt: '2024-02-15',
    additionalInfo: []
  }
];

export const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    organiserId: 'org_1', // Acme Events
    title: 'Tech Summit 2024',
    date: '2024-11-15',
    isMultiDay: true,
    endDate: '2024-11-17',
    location: 'Cape Town Convention Centre',
    status: EventStatus.LIVE,
    registrations: 450,
    capacity: 700, // Sum of tickets
    views: 3420,
    revenue: 450000,
    imageUrl: 'https://picsum.photos/400/200?random=1',
    formConfig: [
      // Standard Profile Fields
      { id: 'sys_1', type: 'text', label: 'First Name', required: true, systemKey: 'firstName' },
      { id: 'sys_2', type: 'text', label: 'Last Name / Surname', required: true, systemKey: 'lastName' },
      { id: 'sys_3', type: 'date', label: 'Date of Birth', required: true, systemKey: 'dob', helpText: 'Used to calculate age' },
      { id: 'sys_4', type: 'email', label: 'Email Address', required: true, systemKey: 'email', helpText: 'We verify this is a valid email address' },
      { id: 'sys_5', type: 'phone', label: 'Mobile Number', required: true, systemKey: 'mobile', placeholder: '+27', helpText: '10 digit number with international prefix (e.g. +27)' },
      
      // Custom Fields
      { id: 'cust_1', type: 'header', label: 'Additional Information', required: false },
      { id: 'tshirt', label: 'T-Shirt Size', type: 'select', options: ['S', 'M', 'L', 'XL'], required: true },
      { id: 'job_title', label: 'Job Title', type: 'text', required: false }
    ],
    surveyConfig: [
      { id: 'surv_1', type: 'select', label: 'How did you hear about us?', required: false, options: ['Social Media', 'Email', 'Friend', 'Other'] },
      { id: 'surv_2', type: 'number', label: 'Rate your excitement (1-10)', required: false, placeholder: '10' }
    ],
    inventory: [
      {
        id: 'inv-1',
        name: 'Event T-Shirt 2024',
        description: 'Official limited edition cotton t-shirt.',
        active: true,
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=500', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=500'],
        hasVariants: true,
        options: [
          { id: 'opt-1', name: 'Color', values: ['Black', 'White'] },
          { id: 'opt-2', name: 'Size', values: ['S', 'M', 'L'] }
        ],
        variants: [
          { id: 'v1', name: 'Black / S', price: 250, stock: 50, sold: 12, options: { 'Color': 'Black', 'Size': 'S' } },
          { id: 'v2', name: 'Black / M', price: 250, stock: 100, sold: 45, options: { 'Color': 'Black', 'Size': 'M' } },
          { id: 'v3', name: 'Black / L', price: 250, stock: 100, sold: 30, options: { 'Color': 'Black', 'Size': 'L' } },
          { id: 'v4', name: 'White / S', price: 250, stock: 50, sold: 5, options: { 'Color': 'White', 'Size': 'S' } },
          { id: 'v5', name: 'White / M', price: 250, stock: 100, sold: 10, options: { 'Color': 'White', 'Size': 'M' } },
          { id: 'v6', name: 'White / L', price: 250, stock: 100, sold: 8, options: { 'Color': 'White', 'Size': 'L' } },
        ],
        price: 250, // Base fallback
        stock: 500 // Total fallback
      },
      {
        id: 'inv-2',
        name: 'Vip Lanyard',
        description: 'Collectible lanyard.',
        active: true,
        images: ['https://images.unsplash.com/photo-1575417937786-27d92f5d933e?auto=format&fit=crop&q=80&w=500'],
        hasVariants: false,
        price: 50,
        stock: 200,
        sold: 150,
        options: [],
        variants: []
      }
    ],
    ticketTypes: [
       { id: 't1', name: 'General Access', price: 450, capacity: 600, sold: 250, description: 'Access to all talks' },
       { id: 't2', name: 'VIP Pass', price: 1200, capacity: 100, sold: 85, description: 'Includes lunch and backstage' }
    ],
    vouchers: [
      { id: 'v1', code: 'VIP100', type: 'percentage', value: 100, usageLimit: 10, usedCount: 5, active: true },
      { id: 'v2', code: 'DISCOUNT50', type: 'fixed', value: 50, usageLimit: 100, usedCount: 12, active: true },
      { id: 'v3', code: 'EXPIRED', type: 'percentage', value: 20, usageLimit: 1, usedCount: 1, active: true }
    ]
  },
  {
    id: '2',
    organiserId: 'org_1', // Acme Events
    title: 'Summer Music Festival',
    date: '2024-12-01',
    isMultiDay: false,
    location: 'Green Point Stadium',
    status: EventStatus.DRAFT,
    registrations: 0,
    capacity: 5000,
    views: 120,
    revenue: 0,
    imageUrl: 'https://picsum.photos/400/200?random=2'
  },
  {
    id: '3',
    organiserId: 'org_2', // Festival Kings
    title: 'Developer Workshop',
    date: '2024-10-20',
    isMultiDay: false,
    location: 'Online',
    status: EventStatus.CLOSED,
    registrations: 120,
    capacity: 120,
    views: 800,
    revenue: 24000,
    imageUrl: 'https://picsum.photos/400/200?random=3'
  }
];

export const MOCK_TRANSACTIONS: CreditTransaction[] = [
  { id: 'tx-1', date: '2024-10-01', type: TransactionType.BONUS, amount: 50, description: 'Welcome Bonus', organiserId: 'org_1' },
  { id: 'tx-2', date: '2024-10-02', type: TransactionType.PURCHASE, amount: 500, description: 'Credit Bundle Purchase (R900)', organiserId: 'org_1' },
  { id: 'tx-3', date: '2024-10-05', type: TransactionType.DEDUCTION, amount: -150, description: 'Registrations: Tech Summit', eventId: '1', organiserId: 'org_1' },
  { id: 'tx-4', date: '2024-10-06', type: TransactionType.PURCHASE, amount: 2000, description: 'Credit Bundle Purchase (R3000)', organiserId: 'org_2' },
];

export const REGISTRATION_DATA: AnalyticsDataPoint[] = [
  { name: 'Mon', value: 40 },
  { name: 'Tue', value: 30 },
  { name: 'Wed', value: 20 },
  { name: 'Thu', value: 27 },
  { name: 'Fri', value: 18 },
  { name: 'Sat', value: 23 },
  { name: 'Sun', value: 34 },
];

export const TICKET_SALES_DATA: AnalyticsDataPoint[] = [
  { name: 'General', value: 400 },
  { name: 'VIP', value: 300 },
  { name: 'Student', value: 200 },
  { name: 'Early Bird', value: 278 },
];

export const MOCK_ATTENDEES: Attendee[] = [
  { 
    id: 'a1', eventId: '1', userId: 'u1', name: 'John Doe', email: 'john@example.com', ticketType: 'VIP', status: 'CHECKED-IN', checkedIn: true, registrationDate: '2024-10-12T08:30:00.000Z',
    checkInTime: '2024-11-15T08:15:00.000Z',
    checkInHistory: ['2024-11-15T08:15:00.000Z', '2024-11-16T09:00:00.000Z'],
    phone: '+27 82 123 4567', company: 'Acme Corp', dietaryNotes: 'Vegetarian', ticketId: 'TIX-001',
    customAnswers: [{ fieldId: 'tshirt', label: 'T-Shirt Size', value: 'L' }]
  },
  { 
    id: 'a2', eventId: '1', userId: 'u2', name: 'Jane Smith', email: 'jane@example.com', ticketType: 'General', status: 'REGISTERED', checkedIn: false, registrationDate: '2024-10-13T14:20:00.000Z',
    phone: '+27 83 987 6543', company: 'Global Tech', ticketId: 'TIX-002',
    checkInHistory: []
  }
];

export const CREDIT_PACKAGES = [
  { id: 'pkg_1', credits: 100, price: 'R200', costPerCredit: 'R2.00' },
  { id: 'pkg_2', credits: 500, price: 'R900', costPerCredit: 'R1.80' },
  { id: 'pkg_3', credits: 1000, price: 'R1,600', costPerCredit: 'R1.60' },
  { id: 'pkg_4', credits: 5000, price: 'R6,000', costPerCredit: 'R1.20' },
];
