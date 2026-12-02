"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const accountingController_1 = require("../controllers/accountingController");
const validateMiddleware_1 = require("../middlewares/validateMiddleware");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const financialValidation_1 = require("../validation/financialValidation");
const router = (0, express_1.Router)();
const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...roles)];
// ── Refunds ────────────────────────────────────────────────────
router.get('/refunds', ...admin, accountingController_1.accountingController.listRefunds);
router.get('/refunds/summary', ...admin, accountingController_1.accountingController.getRefundSummary);
// ── Deposits ───────────────────────────────────────────────────
router.get('/deposits', ...admin, accountingController_1.accountingController.listDeposits);
router.get('/deposits/summary', ...admin, accountingController_1.accountingController.getDepositSummary);
router.post('/deposits', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.createDepositSchema), accountingController_1.accountingController.createDeposit);
router.post('/deposits/:id/apply', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.applyDepositSchema), accountingController_1.accountingController.applyDeposit);
router.post('/deposits/:id/refund', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.refundDepositSchema), accountingController_1.accountingController.refundDeposit);
router.post('/deposits/:id/forfeit', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.forfeitDepositSchema), accountingController_1.accountingController.forfeitDeposit);
// ── Tax configuration ──────────────────────────────────────────
router.get('/tax-rates', ...admin, accountingController_1.accountingController.listTaxRates);
router.post('/tax-rates', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.createTaxRateSchema), accountingController_1.accountingController.createTaxRate);
router.put('/tax-rates/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.updateTaxRateSchema), accountingController_1.accountingController.updateTaxRate);
router.delete('/tax-rates/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.deleteTaxRate);
// ── Invoices ───────────────────────────────────────────────────
router.get('/invoices', ...admin, accountingController_1.accountingController.listInvoices);
router.post('/invoices', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.createInvoiceSchema), accountingController_1.accountingController.createInvoice);
router.get('/invoices/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.getInvoice);
router.post('/invoices/:id/refresh', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.refreshInvoice);
router.post('/invoices/:id/cancel', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.cancelInvoice);
// ── Expenses ───────────────────────────────────────────────────
router.get('/expenses', ...admin, accountingController_1.accountingController.listExpenses);
router.get('/expenses/summary', ...admin, accountingController_1.accountingController.getExpenseSummary);
router.get('/expenses/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.getExpense);
router.post('/expenses', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.createExpenseSchema), accountingController_1.accountingController.createExpense);
router.put('/expenses/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.updateExpenseSchema), accountingController_1.accountingController.updateExpense);
router.delete('/expenses/:id', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.invoiceIdSchema), accountingController_1.accountingController.deleteExpense);
// ── Cash drawer ────────────────────────────────────────────────
router.get('/cash-drawer', ...admin, accountingController_1.accountingController.listCashDrawers);
router.get('/cash-drawer/current', ...admin, accountingController_1.accountingController.getCurrentCashDrawer);
router.post('/cash-drawer/open', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.openCashDrawerSchema), accountingController_1.accountingController.openCashDrawer);
router.post('/cash-drawer/:id/close', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.closeCashDrawerSchema), accountingController_1.accountingController.closeCashDrawer);
// ── Daily close ────────────────────────────────────────────────
router.get('/daily-close', ...admin, accountingController_1.accountingController.listDailyCloses);
router.get('/daily-close/preview', ...admin, accountingController_1.accountingController.previewDailyClose);
router.post('/daily-close', ...admin, (0, validateMiddleware_1.validate)(financialValidation_1.closeDaySchema), accountingController_1.accountingController.closeDay);
exports.default = router;
//# sourceMappingURL=accountingRoute.js.map