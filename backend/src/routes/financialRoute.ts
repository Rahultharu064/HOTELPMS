import { Router } from 'express';
import { financialController } from '../controllers/financialController';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';

const router = Router();

const financialRoles = ['superadmin', 'admin', 'manager', 'front_office'];

// Overview KPIs (5-value money model summary)
router.get(
  '/summary',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.getSummary
);

// Per-booking money model (reservation / paid / outstanding / refundable / recognized)
router.get(
  '/bookings/:bookingId/money',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.getBookingMoneyModel
);

// Computed double-entry ledger + trial balance
router.get(
  '/ledger',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.getLedger
);
router.get(
  '/trial-balance',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.getTrialBalance
);

// Payment reconciliation
router.get(
  '/reconciliation',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.reconcilePayments
);

// CSV exports for accountants
router.get(
  '/export/:type',
  authenticateAdmin as any,
  authorizeRoles(...financialRoles) as any,
  financialController.exportReport
);

export default router;
