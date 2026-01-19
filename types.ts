
// Enums
export enum EventStatus {
  DRAFT = 'Draft',
  LIVE = 'Live',
  CLOSED = 'Closed',
}

export enum TransactionType {
  PURCHASE = 'purchase',
  DEDUCTION = 'deduction',
  REFUND = 'refund',
  BONUS = 'bonus',
  ADMIN_ADJUSTMENT = 'admin_adjustment',
}

export enum SAProvince {
  EASTERN_CAPE = 'Eastern Cape',
  FREE_STATE = 'Free State',
  GAUTENG = 'Gauteng',
  KWAZULU_NATAL = 'KwaZulu-Natal',
  LIMPOPO = 'Limpopo',
  MPUMALANGA = 'Mpumalanga',
  NORTH_WEST = 'North West',
  NORTHERN_CAPE = 'Northern Cape',
  WESTERN_CAPE = 'Western Cape',
}

// Auth Types
export type SystemRole = 'user' | 'agent' | 'organiser' | 'super_admin';

export interface AuthSession {
  isAuthenticated: boolean;
  role: SystemRole | null;
  user: any | null; // Can be UserProfile, OrganiserAccount, RegistrationAgent, or SuperAdmin object
  token?: string;
}

// Interfaces
export interface OrganiserAccount {
  id: string;
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'active' | 'suspended';
  creditBalance: number;
  joinedDate: string;
  lastLogin: string;
  password?: string; // For mock auth
}

export interface RegistrationAgent {
  id: string;
  eventIds: string[]; // List of events they are assigned to
  name: string;
  email: string;
  password?: string;
  accessCode?: string; // Keeping for backward compatibility
  active: boolean;
  addedAt: string;
}

export interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'checkbox';
  options?: string[];
  required: boolean;
}

export type FormFieldType = 'text' | 'number' | 'email' | 'phone' | 'date' | 'select' | 'checkbox' | 'province' | 'city' | 'header' | 'textarea';

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  required: boolean;
  options?: string[]; // For select type
  placeholder?: string;
  helpText?: string;
  systemKey?: string; // If linked to a core profile field (e.g., 'firstName')
  isLocked?: boolean; // If true, cannot be deleted (e.g., Name, Email)
}

export interface UserAnswer {
  fieldId: string;
  label: string;
  value: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  mobile: string;
  province: SAProvince;
  city: string;
  createdAt: string;
  additionalInfo: UserAnswer[]; // Consolidated custom field answers from various events
  password?: string; // For mock auth
}

export interface ProductOption {
  id: string;
  name: string; // e.g., "Color", "Size"
  values: string[]; // e.g., ["Red", "Blue"], ["S", "M"]
}

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Red / S"
  price: number;
  stock: number;
  sold: number;
  sku?: string;
  options: Record<string, string>; // { "Color": "Red", "Size": "S" }
}

export interface InventoryItem {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  
  // Images
  images: string[]; // 0 is main, others are gallery
  
  // Simple Product Data
  price?: number; 
  stock?: number;
  sold?: number;

  // Variable Product Data
  hasVariants: boolean;
  options: ProductOption[];
  variants: ProductVariant[];
}

export interface EmailTemplate {
  id: string;
  trigger: 'registration_success' | 'event_reminder' | 'post_event';
  name: string;
  subject: string;
  body: string;
  enabled: boolean;
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  capacity: number;
  sold: number;
  description?: string;
  salesEndsAt?: string;
}

export interface Voucher {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number; // e.g. 100 for free (percentage) or 50 for R50 off (fixed)
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface Event {
  id: string;
  organiserId: string; // Link event to specific organiser
  title: string;
  date: string; // Start Date
  endDate?: string; // Optional End Date for multi-day
  isMultiDay: boolean;
  location: string;
  status: EventStatus;
  registrations: number;
  capacity: number; // Derived from tickets usually, but kept for aggregate
  views: number; // Page views
  revenue: number;
  imageUrl?: string;
  customFields?: CustomField[]; // Deprecated in favor of formConfig, kept for backward compat
  formConfig?: FormField[]; // The new source of truth for the form builder
  surveyConfig?: FormField[]; // Optional post-registration survey
  inventory?: InventoryItem[];
  emailTemplates?: EmailTemplate[];
  ticketTypes?: TicketType[];
  vouchers?: Voucher[]; // New voucher system
  agents?: RegistrationAgent[]; // List of agents assigned to this event
}

export interface CreditTransaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  description: string;
  eventId?: string;
  organiserId?: string; // Link transaction to organiser
}

export interface OrganiserStats {
  totalEvents: number;
  totalRegistrations: number;
  totalRevenue: number;
  creditBalance: number;
}

export interface AnalyticsDataPoint {
  name: string;
  value: number;
}

export interface Attendee {
  id: string;
  eventId: string;
  userId?: string; // Link to global profile if they have one
  name: string;
  email: string;
  ticketType: string;
  status: 'REGISTERED' | 'CHECKED-IN' | 'CHECKED-OUT';
  registrationDate: string; // Date time of registration
  checkInTime?: string; // ISO String (Most recent)
  checkInHistory?: string[]; // Array of ISO strings for multiple check-ins
  checkOutTime?: string; // ISO String
  checkedIn: boolean; // Computed helper, usually true if status is CHECKED-IN
  phone?: string;
  company?: string;
  dietaryNotes?: string;
  ticketId?: string;
  customAnswers?: UserAnswer[];
}
