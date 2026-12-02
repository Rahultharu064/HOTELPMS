import { Router } from 'express';
import { accountingController } from '../controllers/accountingController';
import { validate } from '../middlewares/validateMiddleware';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';
import {
  createDepositSchema,
  applyDepositSchema,
  refundDepositSchema,
  forfeitDepositSchema,
  createTaxRateSchema,
  updateTaxRateSchema,
  createInvoiceSchema,
  invoiceIdSchema,
  createExpenseSchema,
  updateExpenseSchema,
  openCashDrawerSchema,
  closeCashDrawerSchema,
  closeDaySchema,
} from '../validation/financialValidation';

const router = Router();

const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [authenticateAdmin as any, authorizeRoles(...roles) as any];

// ── Refunds ────────────────────────────────────────────────────
router.get('/refunds', ...admin, accountingController.listRefunds);
router.get('/refunds/summary', ...admin, accountingController.getRefundSummary);

// ── Deposits ───────────────────────────────────────────────────
router.get('/deposits', ...admin, accountingController.listDeposits);
router.get('/deposits/summary', ...admin, accountingController.getDepositSummary);
router.post('/deposits', ...admin, validate(createDepositSchema), accountingController.createDeposit);
router.post('/deposits/:id/apply', ...admin, validate(applyDepositSchema), accountingController.applyDeposit);
router.post('/deposits/:id/refund', ...admin, validate(refundDepositSchema), accountingController.refundDeposit);
router.post('/deposits/:id/forfeit', ...admin, validate(forfeitDepositSchema), accountingController.forfeitDeposit);

// ── Tax configuration ──────────────────────────────────────────
router.get('/tax-rates', ...admin, accountingController.listTaxRates);
router.post('/tax-rates', ...admin, validate(createTaxRateSchema), accountingController.createTaxRate);
router.put('/tax-rates/:id', ...admin, validate(updateTaxRateSchema), accountingController.updateTaxRate);
router.delete('/tax-rates/:id', ...admin, validate(invoiceIdSchema), accountingController.deleteTaxRate);

// ── Invoices ───────────────────────────────────────────────────
router.get('/invoices', ...admin, accountingController.listInvoices);
router.post('/invoices', ...admin, validate(createInvoiceSchema), accountingController.createInvoice);
router.get('/invoices/:id', ...admin, validate(invoiceIdSchema), accountingController.getInvoice);
router.post('/invoices/:id/refresh', ...admin, validate(invoiceIdSchema), accountingController.refreshInvoice);
router.post('/invoices/:id/cancel', ...admin, validate(invoiceIdSchema), accountingController.cancelInvoice);

// ── Expenses ───────────────────────────────────────────────────
router.get('/expenses', ...admin, accountingController.listExpenses);
router.get('/expenses/summary', ...admin, accountingController.getExpenseSummary);
router.get('/expenses/:id', ...admin, validate(invoiceIdSchema), accountingController.getExpense);
router.post('/expenses', ...admin, validate(createExpenseSchema), accountingController.createExpense);
router.put('/expenses/:id', ...admin, validate(updateExpenseSchema), accountingController.updateExpense);
router.delete('/expenses/:id', ...admin, validate(invoiceIdSchema), accountingController.deleteExpense);

// ── Cash drawer ────────────────────────────────────────────────
router.get('/cash-drawer', ...admin, accountingController.listCashDrawers);
router.get('/cash-drawer/current', ...admin, accountingController.getCurrentCashDrawer);
router.post('/cash-drawer/open', ...admin, validate(openCashDrawerSchema), accountingController.openCashDrawer);
router.post('/cash-drawer/:id/close', ...admin, validate(closeCashDrawerSchema), accountingController.closeCashDrawer);

// ── Daily close ────────────────────────────────────────────────
router.get('/daily-close', ...admin, accountingController.listDailyCloses);
router.get('/daily-close/preview', ...admin, accountingController.previewDailyClose);
router.post('/daily-close', ...admin, validate(closeDaySchema), accountingController.closeDay);

export default router;
