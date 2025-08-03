// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// User & Auth Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Client Types
export interface Client {
  id: string;
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country: string;
  vatNumber?: string;
  kvkNumber?: string;
  paymentTerms: number;
  defaultHourlyRate: number;
  currency: string;
  notes?: string;
  isActive: boolean;
  clientType: 'business' | 'government' | 'individual';
  createdAt: string;
  updatedAt: string;
  projects?: Project[];
}

// Project Types
export interface Project {
  id: string;
  clientId: string;
  name: string;
  description?: string;
  projectType: 'hourly' | 'fixed_price' | 'retainer';
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  startDate?: string;
  endDate?: string;
  budgetHours?: number;
  budgetAmount?: number;
  hourlyRate: number;
  travelRate?: number;
  remoteRate?: number;
  onsiteRate?: number;
  billingCycle: 'weekly' | 'bi_weekly' | 'monthly' | 'milestone' | 'project_end';
  currency: string;
  vatRate: number;
  requiresApproval: boolean;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  totalHours?: number;
  budgetProgress?: number;
}

// Timesheet Types
export interface Timesheet {
  id: string;
  projectId: string;
  date: string;
  startTime?: string;
  endTime?: string;
  hours: number;
  taskDescription: string;
  workType: 'consulting' | 'development' | 'analysis' | 'training' | 'support' | 'travel' | 'meeting';
  locationType: 'remote' | 'onsite' | 'travel';
  hourlyRate: number;
  amount: number;
  billable: boolean;
  invoiced: boolean;
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  project?: Project;
}

// Invoice Types
export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId?: string;
  invoiceDate: string;
  dueDate: string;
  periodStart?: string;
  periodEnd?: string;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  paymentMethod?: string;
  paymentDate?: string;
  paymentReference?: string;
  notes?: string;
  internalNotes?: string;
  termsConditions?: string;
  sentAt?: string;
  sentTo?: string;
  pdfPath?: string;
  language: 'en' | 'nl';
  reminderCount: number;
  lastReminderSent?: string;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  project?: Project;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  timesheetId?: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  itemType: 'time' | 'expense' | 'product' | 'service';
  datePerformed?: string;
  workType?: string;
  locationType?: 'remote' | 'onsite' | 'travel';
  sortOrder: number;
  timesheet?: Timesheet;
}

// Expense Types
export interface Expense {
  id: string;
  projectId?: string;
  date: string;
  description: string;
  category: 'office_supplies' | 'software' | 'hardware' | 'travel' | 'meals' | 'accommodation' | 'training' | 'marketing' | 'utilities' | 'insurance' | 'legal' | 'accounting' | 'other';
  vendor?: string;
  vendorInvoiceNumber?: string;
  amountExclVat: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  paymentMethod: 'bank_transfer' | 'credit_card' | 'cash' | 'ideal';
  billable: boolean;
  invoiced: boolean;
  taxDeductible: boolean;
  receiptPath?: string;
  notes?: string;
  bankTransactionId?: string;
  reconciled: boolean;
  createdAt: string;
  updatedAt: string;
  project?: Project;
}

// VAT Types
export interface VATReturn {
  id: string;
  periodYear: number;
  periodQuarter: number;
  periodStart: string;
  periodEnd: string;
  totalSalesExclVat: number;
  totalSalesVat: number;
  totalPurchasesExclVat: number;
  totalPurchasesVat: number;
  vatDue: number;
  vatReclaim: number;
  netVatDue: number;
  status: 'draft' | 'calculated' | 'submitted' | 'accepted' | 'rejected';
  sbrXmlPath?: string;
  submissionDate?: string;
  submissionReference?: string;
  dueDate: string;
  paymentDate?: string;
  notes?: string;
  korSchemeApplied: boolean;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Types
export interface DashboardMetrics {
  totalClients: number;
  activeProjects: number;
  thisMonthRevenue: number;
  lastMonthRevenue: number;
  revenueGrowth: number;
  unpaidAmount: number;
  unpaidCount: number;
  overdueCount: number;
  thisMonthHours: number;
  uninvoicedHours: number;
}

export interface RecentActivity {
  recentInvoices: Invoice[];
  recentTimesheets: Timesheet[];
}

export interface RevenueChartData {
  period: string;
  revenue: number;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface TimerState {
  isRunning: boolean;
  timesheetId?: string;
  startTime?: Date;
  projectId?: string;
  projectName?: string;
}

// API Error Types
export interface ApiError {
  error: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}