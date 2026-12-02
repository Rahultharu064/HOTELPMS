"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const paymentController_1 = require("../controllers/paymentController");
const validateMiddleware_1 = require("../middlewares/validateMiddleware");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const paymentValidation_1 = require("../validation/paymentValidation");
const router = (0, express_1.Router)();
const paymentController = new paymentController_1.PaymentController();
// Initiate Payment (eSewa / Khalti / COD)
router.post('/initiate', (0, validateMiddleware_1.validate)(paymentValidation_1.initiatePaymentSchema), paymentController.initiatePayment);
// Verify eSewa callback
router.get('/verify-esewa', paymentController.verifyEsewa);
router.post('/verify-esewa', paymentController.verifyEsewa);
// Verify Khalti
router.post('/verify-khalti', paymentController.verifyKhalti);
router.get('/verify-khalti', paymentController.verifyKhalti);
// Get All Payments
router.get('/', (0, validateMiddleware_1.validate)(paymentValidation_1.getPaymentsSchema), paymentController.getAllPayments);
// Transaction audit history
router.get('/transactions', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager', 'front_office'), paymentController.getTransactions);
// Reconciliation of payments against transactions
router.get('/reconcile', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager', 'front_office'), paymentController.reconcilePayments);
// Refund a payment (admin / front office only)
router.post('/:id/refund', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager', 'front_office'), (0, validateMiddleware_1.validate)(paymentValidation_1.refundPaymentSchema), paymentController.refundPayment);
// Retry a failed payment
router.post('/:id/retry', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager', 'front_office'), paymentController.retryPayment);
// Mark a payment as failed
router.post('/:id/fail', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager', 'front_office'), paymentController.markPaymentFailed);
exports.default = router;
//# sourceMappingURL=paymentRoute.js.map