"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const financialController_1 = require("../controllers/financialController");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const router = (0, express_1.Router)();
const financialRoles = ['superadmin', 'admin', 'manager', 'front_office'];
// Overview KPIs (5-value money model summary)
router.get('/summary', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.getSummary);
// Per-booking money model (reservation / paid / outstanding / refundable / recognized)
router.get('/bookings/:bookingId/money', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.getBookingMoneyModel);
// Computed double-entry ledger + trial balance
router.get('/ledger', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.getLedger);
router.get('/trial-balance', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.getTrialBalance);
// Payment reconciliation
router.get('/reconciliation', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.reconcilePayments);
// CSV exports for accountants
router.get('/export/:type', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...financialRoles), financialController_1.financialController.exportReport);
exports.default = router;
//# sourceMappingURL=financialRoute.js.map