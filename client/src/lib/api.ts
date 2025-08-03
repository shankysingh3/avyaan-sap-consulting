import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
// API types will be inferred from usage

const API_BASE_URL = 'http://localhost:3007/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic methods
  async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  async upload<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Auth methods
  async login(email: string, password: string) {
    console.log('API Login attempt:', { email, url: API_BASE_URL + '/auth/login' });
    try {
      const result = await this.post('/auth/login', { email, password });
      console.log('API Login success:', result);
      return result;
    } catch (error) {
      console.error('API Login error:', error);
      throw error;
    }
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    return this.post('/auth/register', userData);
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  // Client methods
  async getClients(params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    clientType?: string;
  }) {
    return this.get('/clients', params);
  }

  async getClient(id: string) {
    return this.get(`/clients/${id}`);
  }

  async createClient(data: any) {
    return this.post('/clients', data);
  }

  async updateClient(id: string, data: any) {
    return this.put(`/clients/${id}`, data);
  }

  async deleteClient(id: string) {
    return this.delete(`/clients/${id}`);
  }

  async validateVAT(vatNumber: string) {
    return this.post('/clients/validate-vat', { vat_number: vatNumber });
  }

  // Project methods
  async getProjects(params?: {
    page?: number;
    limit?: number;
    search?: string;
    clientId?: string;
    status?: string;
    projectType?: string;
    isActive?: boolean;
  }) {
    return this.get('/projects', params);
  }

  async getProject(id: string) {
    return this.get(`/projects/${id}`);
  }

  async createProject(data: any) {
    return this.post('/projects', data);
  }

  async updateProject(id: string, data: any) {
    return this.put(`/projects/${id}`, data);
  }

  async deleteProject(id: string) {
    return this.delete(`/projects/${id}`);
  }

  async getProjectTimesheets(id: string, params?: {
    startDate?: string;
    endDate?: string;
    billable?: boolean;
    invoiced?: boolean;
  }) {
    return this.get(`/projects/${id}/timesheets`, params);
  }

  async getProjectProfitability(id: string) {
    return this.get(`/projects/${id}/profitability`);
  }

  // Timesheet methods
  async getTimesheets(params?: {
    page?: number;
    limit?: number;
    projectId?: string;
    startDate?: string;
    endDate?: string;
    billable?: boolean;
    invoiced?: boolean;
  }) {
    return this.get('/timesheets', params);
  }

  async getTimesheet(id: string) {
    return this.get(`/timesheets/${id}`);
  }

  async createTimesheet(data: any) {
    return this.post('/timesheets', data);
  }

  async updateTimesheet(id: string, data: any) {
    return this.put(`/timesheets/${id}`, data);
  }

  async deleteTimesheet(id: string) {
    return this.delete(`/timesheets/${id}`);
  }

  async getTimesheetSummary(params?: {
    startDate?: string;
    endDate?: string;
    projectId?: string;
  }) {
    return this.get('/timesheets/summary', params);
  }

  async approveTimesheet(id: string, approvedBy?: string) {
    return this.post(`/timesheets/${id}/approve`, { approved_by: approvedBy });
  }

  async startTimer(data: {
    projectId: string;
    taskDescription: string;
    workType?: string;
    locationType?: string;
  }) {
    return this.post('/timesheets/timer/start', data);
  }

  async stopTimer(id: string) {
    return this.put(`/timesheets/timer/${id}/stop`);
  }

  // Invoice methods
  async getInvoices(params?: {
    page?: number;
    limit?: number;
    clientId?: string;
    projectId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    return this.get('/invoices', params);
  }

  async getInvoice(id: string) {
    return this.get(`/invoices/${id}`);
  }

  async createInvoiceFromTimesheets(data: {
    clientId: string;
    projectId?: string;
    timesheetIds: string[];
    invoiceDate?: string;
    dueDate?: string;
    periodStart?: string;
    periodEnd?: string;
    language?: string;
    notes?: string;
    termsConditions?: string;
  }) {
    return this.post('/invoices/from-timesheets', data);
  }

  async updateInvoice(id: string, data: any) {
    return this.put(`/invoices/${id}`, data);
  }

  async deleteInvoice(id: string) {
    return this.delete(`/invoices/${id}`);
  }

  async generateInvoicePDF(id: string) {
    const response = await this.client.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async sendInvoice(id: string, data: {
    email?: string;
    subject?: string;
    message?: string;
  }) {
    return this.post(`/invoices/${id}/send`, data);
  }

  async getInvoiceStats() {
    return this.get('/invoices/stats');
  }

  // Expense methods
  async getExpenses(params?: {
    page?: number;
    limit?: number;
    projectId?: string;
    category?: string;
    startDate?: string;
    endDate?: string;
    billable?: boolean;
    taxDeductible?: boolean;
    reconciled?: boolean;
  }) {
    return this.get('/expenses', params);
  }

  async getExpense(id: string) {
    return this.get(`/expenses/${id}`);
  }

  async createExpense(data: any) {
    return this.post('/expenses', data);
  }

  async updateExpense(id: string, data: any) {
    return this.put(`/expenses/${id}`, data);
  }

  async deleteExpense(id: string) {
    return this.delete(`/expenses/${id}`);
  }

  async getExpenseSummary(params?: {
    startDate?: string;
    endDate?: string;
    projectId?: string;
  }) {
    return this.get('/expenses/summary', params);
  }

  async getExpenseCategories() {
    return this.get('/expenses/categories');
  }

  async uploadReceipt(id: string, file: File) {
    const formData = new FormData();
    formData.append('receipt', file);
    return this.upload(`/expenses/${id}/receipt`, formData);
  }

  async getReceipt(id: string) {
    const response = await this.client.get(`/expenses/${id}/receipt`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // VAT methods
  async getVATReturns(params?: { year?: number }) {
    return this.get('/vat/returns', params);
  }

  async getVATReturn(id: string) {
    return this.get(`/vat/returns/${id}`);
  }

  async calculateVATReturn(data: { year: number; quarter: number }) {
    return this.post('/vat/calculate', data);
  }

  async updateVATReturn(id: string, data: any) {
    return this.put(`/vat/returns/${id}`, data);
  }

  async generateSBRXML(id: string) {
    const response = await this.client.get(`/vat/returns/${id}/sbr-xml`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async getVATOverview() {
    return this.get('/vat/overview');
  }

  async checkKORStatus(params?: { year?: number }) {
    return this.get('/vat/kor-status', params);
  }

  // Dashboard methods
  async getDashboardOverview() {
    return this.get('/dashboard/overview');
  }

  async getRecentActivity() {
    return this.get('/dashboard/recent-activity');
  }

  async getRevenueChart(params?: { period?: string }) {
    return this.get('/dashboard/revenue-chart', params);
  }

  // Invoice methods (missing)
  async createInvoice(data: {
    clientId: string;
    timesheetIds: string[];
    issueDate: string;
    dueDate: string;
  }) {
    return this.post('/invoices/create', data);
  }

  // Expense methods (missing)
  async createExpenseWithReceipt(formData: FormData) {
    return this.upload('/expenses/with-receipt', formData);
  }

  // VAT & Tax methods (missing)
  async getVATSummary(params?: { year?: number }) {
    return this.get('/vat/summary', params);
  }

  async getTaxCalculation(params?: { year?: number }) {
    return this.get('/vat/tax-calculation', params);
  }

  async generateVATReturn(data: { year: number; quarter: number }) {
    return this.post('/vat/generate-return', data);
  }

  async downloadSBRFile(params?: { year?: number }) {
    const response = await this.client.get('/vat/sbr-export', {
      params,
      responseType: 'blob',
    });
    return response;
  }

  // Reports methods (missing)
  async getReportSummary(params?: { period?: string }) {
    return this.get('/dashboard/report-summary', params);
  }

  async getRevenueReport(params?: { period?: string }) {
    return this.get('/dashboard/revenue-report', params);
  }

  async getClientReports(params?: { period?: string }) {
    return this.get('/dashboard/client-reports', params);
  }

  async getProjectReports(params?: { period?: string }) {
    return this.get('/dashboard/project-reports', params);
  }

  async exportReport(data: {
    type: 'pdf' | 'excel' | 'csv';
    period: string;
    reportType: string;
  }) {
    const response = await this.client.post('/dashboard/export-report', data, {
      responseType: 'blob',
    });
    return response;
  }
}

export const api = new ApiClient();
export default api;