"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeDaySchema = exports.closeCashDrawerSchema = exports.openCashDrawerSchema = exports.updateExpenseSchema = exports.createExpenseSchema = exports.invoiceIdSchema = exports.createInvoiceSchema = exports.updateTaxRateSchema = exports.createTaxRateSchema = exports.forfeitDepositSchema = exports.refundDepositSchema = exports.applyDepositSchema = exports.createDepositSchema = void 0;
const zod_1 = require("zod");
const idParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
});
const methodEnum = zod_1.z.enum(['cash', 'esewa', 'khalti']);
const expenseCategoryEnum = zod_1.z.enum([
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
exports.createDepositSchema = zod_1.z.object({
    body: zod_1.z.object({
        bookingId: zod_1.z.number().int().positive().optional(),
        guestId: zod_1.z.number().int().positive().optional(),
        amount: zod_1.z.number().positive('Deposit amount must be greater than 0'),
        method: methodEnum.optional(),
        notes: zod_1.z.string().max(1000).optional(),
    }),
});
exports.applyDepositSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        bookingId: zod_1.z.number().int().positive().optional(),
    }),
});
exports.refundDepositSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        reason: zod_1.z.string().min(3).max(500),
    }),
});
exports.forfeitDepositSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        notes: zod_1.z.string().max(1000).optional(),
    }),
});
// ── Tax configuration ──────────────────────────────────────────
exports.createTaxRateSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2).max(100),
        rate: zod_1.z.number().positive(),
        type: zod_1.z.enum(['percentage', 'fixed']).optional(),
        appliesTo: zod_1.z.enum(['room', 'service', 'all']).optional(),
        isDefault: zod_1.z.boolean().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
exports.updateTaxRateSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        name: zod_1.z.string().min(2).max(100).optional(),
        rate: zod_1.z.number().positive().optional(),
        type: zod_1.z.enum(['percentage', 'fixed']).optional(),
        appliesTo: zod_1.z.enum(['room', 'service', 'all']).optional(),
        isDefault: zod_1.z.boolean().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
// ── Invoices ───────────────────────────────────────────────────
exports.createInvoiceSchema = zod_1.z.object({
    body: zod_1.z.object({
        bookingId: zod_1.z.number().int().positive(),
        notes: zod_1.z.string().max(2000).optional(),
        dueDate: zod_1.z.string().optional(),
    }),
});
exports.invoiceIdSchema = idParamSchema;
// ── Expenses ───────────────────────────────────────────────────
exports.createExpenseSchema = zod_1.z.object({
    body: zod_1.z.object({
        category: expenseCategoryEnum.optional(),
        vendor: zod_1.z.string().max(150).optional(),
        description: zod_1.z.string().max(2000).optional(),
        amount: zod_1.z.number().positive('Expense amount must be greater than 0'),
        method: methodEnum.optional(),
        reference: zod_1.z.string().max(100).optional(),
        receiptUrl: zod_1.z.string().max(500).optional(),
        incurredAt: zod_1.z.string().optional(),
    }),
});
exports.updateExpenseSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        category: expenseCategoryEnum.optional(),
        vendor: zod_1.z.string().max(150).optional(),
        description: zod_1.z.string().max(2000).optional(),
        amount: zod_1.z.number().positive().optional(),
        method: methodEnum.optional(),
        reference: zod_1.z.string().max(100).optional(),
        receiptUrl: zod_1.z.string().max(500).optional(),
        incurredAt: zod_1.z.string().optional(),
    }),
});
// ── Cash drawer ────────────────────────────────────────────────
exports.openCashDrawerSchema = zod_1.z.object({
    body: zod_1.z.object({
        openingFloat: zod_1.z.number().min(0).optional(),
        notes: zod_1.z.string().max(1000).optional(),
    }),
});
exports.closeCashDrawerSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        countedCash: zod_1.z.number().min(0),
        notes: zod_1.z.string().max(1000).optional(),
    }),
});
// ── Daily close ────────────────────────────────────────────────
exports.closeDaySchema = zod_1.z.object({
    body: zod_1.z.object({
        businessDate: zod_1.z.string().optional(),
        countedClosing: zod_1.z.number().min(0).optional(),
        notes: zod_1.z.string().max(1000).optional(),
    }),
});
//# sourceMappingURL=financialValidation.js.map