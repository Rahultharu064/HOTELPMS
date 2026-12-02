import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController';
import { validate } from '../middlewares/validateMiddleware';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';
import {
  initiatePaymentSchema,
  getPaymentsSchema,
  refundPaymentSchema,
} from '../validation/paymentValidation';

const router = Router();
const paymentController = new PaymentController();

// Initiate Payment (eSewa / Khalti / COD)
router.post(
  '/initiate',
  validate(initiatePaymentSchema),
  paymentController.initiatePayment
);

// Verify eSewa callback
router.get(
  '/verify-esewa',
  paymentController.verifyEsewa
);
router.post(
  '/verify-esewa',
  paymentController.verifyEsewa
);

// Verify Khalti
router.post(
  '/verify-khalti',
  paymentController.verifyKhalti
);
router.get(
  '/verify-khalti',
  paymentController.verifyKhalti
);

// Get All Payments
router.get(
  '/',
  validate(getPaymentsSchema),
  paymentController.getAllPayments
);

// Transaction audit history
router.get(
  '/transactions',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager', 'front_office') as any,
  paymentController.getTransactions
);

// Reconciliation of payments against transactions
router.get(
  '/reconcile',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager', 'front_office') as any,
  paymentController.reconcilePayments
);

// Refund a payment (admin / front office only)
router.post(
  '/:id/refund',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager', 'front_office') as any,
  validate(refundPaymentSchema),
  paymentController.refundPayment
);

// Retry a failed payment
router.post(
  '/:id/retry',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager', 'front_office') as any,
  paymentController.retryPayment
);

// Mark a payment as failed
router.post(
  '/:id/fail',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager', 'front_office') as any,
  paymentController.markPaymentFailed
);

export default router;
