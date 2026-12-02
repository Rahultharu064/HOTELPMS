"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rateController_1 = require("../controllers/rateController");
const validateMiddleware_1 = require("../middlewares/validateMiddleware");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const rateValidation_1 = require("../validation/rateValidation");
const router = (0, express_1.Router)();
const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...roles)];
// ── Public pricing, policies & checkout holds ──────────────────
router.get('/plans', rateController_1.rateController.listPublicRatePlans);
router.get('/policies', rateController_1.rateController.listPublicPolicies);
router.post('/quote', (0, validateMiddleware_1.validate)(rateValidation_1.quoteStaySchema), rateController_1.rateController.quoteStay);
router.post('/holds', (0, validateMiddleware_1.validate)(rateValidation_1.createHoldSchema), rateController_1.rateController.createHold);
router.delete('/holds/:token', (0, validateMiddleware_1.validate)(rateValidation_1.holdTokenParamSchema), rateController_1.rateController.releaseHold);
// ── Admin rate plans ───────────────────────────────────────────
router.get('/admin/plans', ...admin, rateController_1.rateController.listAdminRatePlans);
router.post('/admin/plans', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.createRatePlanSchema), rateController_1.rateController.createRatePlan);
router.put('/admin/plans/:id', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.updateRatePlanSchema), rateController_1.rateController.updateRatePlan);
router.delete('/admin/plans/:id', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.rateIdParamSchema), rateController_1.rateController.deleteRatePlan);
// ── Admin date-specific pricing & restrictions ─────────────────
router.get('/admin/overrides', ...admin, rateController_1.rateController.listDateOverrides);
router.post('/admin/overrides', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.upsertDateOverrideSchema), rateController_1.rateController.upsertDateOverrides);
router.delete('/admin/overrides/:id', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.rateIdParamSchema), rateController_1.rateController.deleteDateOverride);
// ── Admin cancellation policies ────────────────────────────────
router.get('/admin/policies', ...admin, rateController_1.rateController.listAdminPolicies);
router.post('/admin/policies', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.createPolicySchema), rateController_1.rateController.createPolicy);
router.put('/admin/policies/:id', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.updatePolicySchema), rateController_1.rateController.updatePolicy);
router.delete('/admin/policies/:id', ...admin, (0, validateMiddleware_1.validate)(rateValidation_1.rateIdParamSchema), rateController_1.rateController.deletePolicy);
// ── Admin active holds monitor ─────────────────────────────────
router.get('/admin/holds', ...admin, rateController_1.rateController.listActiveHolds);
exports.default = router;
//# sourceMappingURL=rateRoute.js.map