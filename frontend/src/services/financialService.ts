import { api, BACKEND_ROOT } from './api';
import type { ApiResponse } from './api';

/** Prisma Decimals arrive as strings, so money values can be either. */
export type Money = number | string;

export type DateRange = { startDate?: string; endDate?: string };

/* ── Reporting ─────────────────────────────────────────────────── */

export type MoneyModel = {
  bookingId: number;
  bookingNumber: string;
  status: string;
  reservationAmount: Money;
  serviceAmount: Money;
  totalCharges: Money;
  grossCollected: Money;
  refunded: Money;
  amountPaid: Money;
  outstandingBalance: Money;
  recognizedRevenue: Money;
  refundableAmount: Money;
};

export type FinancialSummary = {
  range: { startDate: string; endDate: string };
  reservationAmount: Money;
  serviceAmount: Money;
  totalCharges: Money;
  grossCollected: Money;
  refunds: Money;
  amountPaid: Money;
  outstandingBalance: Money;
  refundableAmount: Money;
  recognizedRevenue: Money;
  deferredRevenue: Money;
  depositsHeld: Money;
  expenses: Money;
  netOperating: Money;
  counts: {
    bookings: number;
    activeBookings: number;
    payments: number;
    refunds: number;
    invoices: number;
    deposits: number;
  };
};

export type LedgerSource = 'payment' | 'refund' | 'expense' | 'revenue';

export type LedgerEntry = {
  date: string;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: Money;
  source: LedgerSource;
};

export type TrialBalance = {
  rows: Array<{ account: string; debit: Money; credit: Money }>;
  totalDebit: Money;
  totalCredit: Money;
  balanced: boolean;
};

export type ReconciliationMatch = {
  paymentId: number;
  reference: string;
  bookingNumber: string | null;
  amount: Money;
  paymentStatus: string;
  transactionStatus: string;
  method: string;
  consistent: boolean;
};

export type ReconciliationOrphan = {
  transactionId: number;
  reference: string;
  provider: string | null;
  amount: Money;
  status: string;
};

export type ReconciliationUnmatched = {
  paymentId: number;
  reference: string | null;
  bookingNumber: string | null;
  amount: Money;
  status: string;
  method: string;
  issue: string;
};

export type ReconciliationResult = {
  range: { startDate: string; endDate: string };
  summary: {
    totalPayments: number;
    matched: number;
    unmatched: number;
    orphanTransactions: number;
    inconsistent: number;
  };
  matched: ReconciliationMatch[];
  unmatchedPayments: ReconciliationUnmatched[];
  orphanTransactions: ReconciliationOrphan[];
  inconsistent: ReconciliationMatch[];
};

export type ExportType = 'payments' | 'refunds' | 'expenses' | 'invoices' | 'ledger';

/* ── Accounting ────────────────────────────────────────────────── */

export type Refund = {
  id: number;
  paymentId: number;
  bookingId: number | null;
  amount: Money;
  currency: string;
  method: string;
  status: string;
  reference: string;
  reason: string | null;
  notes: string | null;
  processedBy: string | null;
  processedAt: string | null;
  createdAt: string;
  payment?: { method: string; reference: string | null };
  booking?: { bookingNumber: string } | null;
};

export type Deposit = {
  id: number;
  bookingId: number | null;
  guestId: number | null;
  amount: Money;
  currency: string;
  method: string;
  status: 'held' | 'applied' | 'refunded' | 'forfeited';
  reference: string;
  notes: string | null;
  receivedBy: string | null;
  receivedAt: string;
  appliedAt: string | null;
  booking?: { bookingNumber: string } | null;
  guest?: { firstName: string; lastName: string } | null;
};

export type TaxRate = {
  id: number;
  name: string;
  rate: Money;
  type: 'percentage' | 'fixed';
  appliesTo: 'room' | 'service' | 'all';
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
};

export type InvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: Money;
  amount: Money;
};

export type Invoice = {
  id: number;
  invoiceNumber: string;
  bookingId: number | null;
  guestId: number | null;
  subtotal: Money;
  discountAmount: Money;
  taxAmount: Money;
  total: Money;
  amountPaid: Money;
  balance: Money;
  currency: string;
  status: string;
  lineItems: InvoiceLineItem[] | null;
  notes: string | null;
  issuedAt: string;
  dueDate: string | null;
  createdBy: string | null;
  booking?: { bookingNumber: string } | null;
  guest?: { firstName: string; lastName: string; email?: string } | null;
};

export type ExpenseCategory =
  | 'salaries'
  | 'utilities'
  | 'supplies'
  | 'maintenance'
  | 'marketing'
  | 'food_beverage'
  | 'rent'
  | 'transportation'
  | 'miscellaneous';

export type Expense = {
  id: number;
  category: ExpenseCategory;
  vendor: string | null;
  description: string | null;
  amount: Money;
  currency: string;
  method: string;
  reference: string | null;
  receiptUrl: string | null;
  incurredAt: string;
  createdBy: string | null;
  createdAt: string;
};

export type CashDrawerSession = {
  id: number;
  openedBy: string;
  closedBy: string | null;
  openingFloat: Money;
  expectedCash: Money;
  countedCash: Money | null;
  difference: Money | null;
  currency: string;
  status: 'open' | 'closed';
  notes: string | null;
  openedAt: string;
  closedAt: string | null;
  movements?: {
    cashIn: Money;
    refundsOut: Money;
    expensesOut: Money;
    cashOut: Money;
  };
};

export type DailyClose = {
  id: number;
  businessDate: string;
  openingBalance: Money;
  totalCash: Money;
  totalDigital: Money;
  totalExpenses: Money;
  totalRefunds: Money;
  expectedClosing: Money;
  countedClosing: Money | null;
  difference: Money | null;
  currency: string;
  status: 'open' | 'closed';
  closedBy: string | null;
  notes: string | null;
  createdAt: string;
};

export type DailyClosePreview = {
  businessDate: string;
  openingBalance: Money;
  totalCash: Money;
  totalDigital: Money;
  totalRefunds: Money;
  totalExpenses: Money;
  expectedClosing: Money;
};

type Pagination = { page: number; limit: number; total: number; totalPages: number };

export const financialService = {
  /* Reporting */
  async getSummary(range: DateRange = {}): Promise<ApiResponse<FinancialSummary>> {
    return api.get<ApiResponse<FinancialSummary>>('/financials/summary', { params: range });
  },

  async getBookingMoneyModel(bookingId: number): Promise<ApiResponse<MoneyModel>> {
    return api.get<ApiResponse<MoneyModel>>(`/financials/bookings/${bookingId}/money`);
  },

  async getLedger(range: DateRange = {}): Promise<ApiResponse<LedgerEntry[]>> {
    return api.get<ApiResponse<LedgerEntry[]>>('/financials/ledger', { params: range });
  },

  async getTrialBalance(range: DateRange = {}): Promise<ApiResponse<TrialBalance>> {
    return api.get<ApiResponse<TrialBalance>>('/financials/trial-balance', { params: range });
  },

  async reconcile(range: DateRange = {}): Promise<ApiResponse<ReconciliationResult>> {
    return api.get<ApiResponse<ReconciliationResult>>('/financials/reconciliation', { params: range });
  },

  /** Downloads a CSV export using the admin token. */
  async downloadReport(type: ExportType, range: DateRange = {}) {
    const params = new URLSearchParams();
    if (range.startDate) params.append('startDate', range.startDate);
    if (range.endDate) params.append('endDate', range.endDate);
    const query = params.toString();
    const url = `${BACKEND_ROOT}/api/financials/export/${type}${query ? `?${query}` : ''}`;

    const token = localStorage.getItem('admin_token') || localStorage.getItem('guest_token');
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new Error(`Export failed (${response.status})`);
    }
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${type}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(objectUrl);
  },

  /* Refunds */
  async listRefunds(params: { page?: number; limit?: number; status?: string; bookingId?: number } & DateRange = {}) {
    return api.get<ApiResponse<{ refunds: Refund[]; pagination: Pagination }>>('/accounting/refunds', { params });
  },

  async getRefundSummary(range: DateRange = {}) {
    return api.get<ApiResponse<{ count: number; total: Money }>>('/accounting/refunds/summary', { params: range });
  },

  /* Deposits */
  async listDeposits(params: { page?: number; limit?: number; status?: string; bookingId?: number } = {}) {
    return api.get<ApiResponse<{ deposits: Deposit[]; pagination: Pagination }>>('/accounting/deposits', { params });
  },

  async getDepositSummary() {
    return api.get<ApiResponse<Record<string, { count: number; total: Money }>>>('/accounting/deposits/summary');
  },

  async createDeposit(data: {
    bookingId?: number;
    guestId?: number;
    amount: number;
    method?: string;
    notes?: string;
  }) {
    return api.post<ApiResponse<Deposit>>('/accounting/deposits', data);
  },

  async applyDeposit(id: number, bookingId?: number) {
    return api.post<ApiResponse<Deposit>>(`/accounting/deposits/${id}/apply`, { bookingId });
  },

  async refundDeposit(id: number, reason: string) {
    return api.post<ApiResponse<Deposit>>(`/accounting/deposits/${id}/refund`, { reason });
  },

  async forfeitDeposit(id: number, notes?: string) {
    return api.post<ApiResponse<Deposit>>(`/accounting/deposits/${id}/forfeit`, { notes });
  },

  /* Tax configuration */
  async listTaxRates(activeOnly = false) {
    return api.get<ApiResponse<TaxRate[]>>('/accounting/tax-rates', { params: activeOnly ? { activeOnly: true } : undefined });
  },

  async createTaxRate(data: Partial<TaxRate>) {
    return api.post<ApiResponse<TaxRate>>('/accounting/tax-rates', data);
  },

  async updateTaxRate(id: number, data: Partial<TaxRate>) {
    return api.put<ApiResponse<TaxRate>>(`/accounting/tax-rates/${id}`, data);
  },

  async deleteTaxRate(id: number) {
    return api.delete<ApiResponse<null>>(`/accounting/tax-rates/${id}`);
  },

  /* Invoices */
  async listInvoices(params: { page?: number; limit?: number; status?: string; bookingId?: number } = {}) {
    return api.get<ApiResponse<{ invoices: Invoice[]; pagination: Pagination }>>('/accounting/invoices', { params });
  },

  async getInvoice(id: number) {
    return api.get<ApiResponse<Invoice>>(`/accounting/invoices/${id}`);
  },

  async createInvoice(data: { bookingId: number; notes?: string; dueDate?: string }) {
    return api.post<ApiResponse<Invoice>>('/accounting/invoices', data);
  },

  async refreshInvoice(id: number) {
    return api.post<ApiResponse<Invoice>>(`/accounting/invoices/${id}/refresh`, {});
  },

  async cancelInvoice(id: number) {
    return api.post<ApiResponse<Invoice>>(`/accounting/invoices/${id}/cancel`, {});
  },

  /* Expenses */
  async listExpenses(params: { page?: number; limit?: number; category?: string } & DateRange = {}) {
    return api.get<ApiResponse<{ expenses: Expense[]; totalAmount: Money; pagination: Pagination }>>('/accounting/expenses', { params });
  },

  async getExpenseSummary(range: DateRange = {}) {
    return api.get<ApiResponse<{ byCategory: Array<{ category: string; count: number; total: Money }>; total: Money }>>(
      '/accounting/expenses/summary',
      { params: range }
    );
  },

  async createExpense(data: {
    category?: string;
    vendor?: string;
    description?: string;
    amount: number;
    method?: string;
    reference?: string;
    incurredAt?: string;
  }) {
    return api.post<ApiResponse<Expense>>('/accounting/expenses', data);
  },

  async updateExpense(id: number, data: Partial<Expense>) {
    return api.put<ApiResponse<Expense>>(`/accounting/expenses/${id}`, data);
  },

  async deleteExpense(id: number) {
    return api.delete<ApiResponse<null>>(`/accounting/expenses/${id}`);
  },

  /* Cash drawer */
  async getCurrentCashDrawer() {
    return api.get<ApiResponse<CashDrawerSession | null>>('/accounting/cash-drawer/current');
  },

  async openCashDrawer(data: { openingFloat?: number; notes?: string }) {
    return api.post<ApiResponse<CashDrawerSession>>('/accounting/cash-drawer/open', data);
  },

  async closeCashDrawer(id: number, data: { countedCash: number; notes?: string }) {
    return api.post<ApiResponse<CashDrawerSession>>(`/accounting/cash-drawer/${id}/close`, data);
  },

  async listCashDrawers(params: { page?: number; limit?: number; status?: string } = {}) {
    return api.get<ApiResponse<{ sessions: CashDrawerSession[]; pagination: Pagination }>>('/accounting/cash-drawer', { params });
  },

  /* Daily close */
  async previewDailyClose(date?: string) {
    return api.get<ApiResponse<DailyClosePreview>>('/accounting/daily-close/preview', {
      params: date ? { date } : undefined,
    });
  },

  async closeDay(data: { businessDate?: string; countedClosing?: number; notes?: string }) {
    return api.post<ApiResponse<DailyClose>>('/accounting/daily-close', data);
  },

  async listDailyCloses(params: { page?: number; limit?: number } = {}) {
    return api.get<ApiResponse<{ closes: DailyClose[]; pagination: Pagination }>>('/accounting/daily-close', { params });
  },
};

export default financialService;
