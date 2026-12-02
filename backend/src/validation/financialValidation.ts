import { z } from 'zod';

const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
  }),
});

const methodEnum = z.enum(['cash', 'esewa', 'khalti']);
const expenseCategoryEnum = z.enum([
  'salaries',
  'utilities',
  'supplies',
  'maintenance',
  'marketing',
  'food_beverage',
  'rent',
  'transportation',
  'miscellaneous',
]);

// ── Deposits ───────────────────────────────────────────────────
export const createDepositSchema = z.object({
  body: z.object({
    bookingId: z.number().int().positive().optional(),
    guestId: z.number().int().positive().optional(),
    amount: z.number().positive('Deposit amount must be greater than 0'),
    method: methodEnum.optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const applyDepositSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    bookingId: z.number().int().positive().optional(),
  }),
});

export const refundDepositSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    reason: z.string().min(3).max(500),
  }),
});

export const forfeitDepositSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    notes: z.string().max(1000).optional(),
  }),
});

// ── Tax configuration ──────────────────────────────────────────
export const createTaxRateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    rate: z.number().positive(),
    type: z.enum(['percentage', 'fixed']).optional(),
    appliesTo: z.enum(['room', 'service', 'all']).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateTaxRateSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    rate: z.number().positive().optional(),
    type: z.enum(['percentage', 'fixed']).optional(),
    appliesTo: z.enum(['room', 'service', 'all']).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  }),
});

// ── Invoices ───────────────────────────────────────────────────
export const createInvoiceSchema = z.object({
  body: z.object({
    bookingId: z.number().int().positive(),
    notes: z.string().max(2000).optional(),
    dueDate: z.string().optional(),
  }),
});

export const invoiceIdSchema = idParamSchema;

// ── Expenses ───────────────────────────────────────────────────
export const createExpenseSchema = z.object({
  body: z.object({
    category: expenseCategoryEnum.optional(),
    vendor: z.string().max(150).optional(),
    description: z.string().max(2000).optional(),
    amount: z.number().positive('Expense amount must be greater than 0'),
    method: methodEnum.optional(),
    reference: z.string().max(100).optional(),
    receiptUrl: z.string().max(500).optional(),
    incurredAt: z.string().optional(),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    category: expenseCategoryEnum.optional(),
    vendor: z.string().max(150).optional(),
    description: z.string().max(2000).optional(),
    amount: z.number().positive().optional(),
    method: methodEnum.optional(),
    reference: z.string().max(100).optional(),
    receiptUrl: z.string().max(500).optional(),
    incurredAt: z.string().optional(),
  }),
});

// ── Cash drawer ────────────────────────────────────────────────
export const openCashDrawerSchema = z.object({
  body: z.object({
    openingFloat: z.number().min(0).optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const closeCashDrawerSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    countedCash: z.number().min(0),
    notes: z.string().max(1000).optional(),
  }),
});

// ── Daily close ────────────────────────────────────────────────
export const closeDaySchema = z.object({
  body: z.object({
    businessDate: z.string().optional(),
    countedClosing: z.number().min(0).optional(),
    notes: z.string().max(1000).optional(),
  }),
});
