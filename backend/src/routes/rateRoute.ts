import { Router } from 'express';
import { rateController } from '../controllers/rateController';
import { validate } from '../middlewares/validateMiddleware';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';
import {
  rateIdParamSchema,
  quoteStaySchema,
  createHoldSchema,
  holdTokenParamSchema,
  createRatePlanSchema,
  updateRatePlanSchema,
  upsertDateOverrideSchema,
  createPolicySchema,
  updatePolicySchema,
} from '../validation/rateValidation';

const router = Router();
const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [authenticateAdmin as any, authorizeRoles(...roles) as any];

// ── Public pricing, policies & checkout holds ──────────────────
router.get('/plans', rateController.listPublicRatePlans);
router.get('/policies', rateController.listPublicPolicies);
router.post('/quote', validate(quoteStaySchema), rateController.quoteStay);
router.post('/holds', validate(createHoldSchema), rateController.createHold);
router.delete('/holds/:token', validate(holdTokenParamSchema), rateController.releaseHold);

// ── Admin rate plans ───────────────────────────────────────────
router.get('/admin/plans', ...admin, rateController.listAdminRatePlans);
router.post('/admin/plans', ...admin, validate(createRatePlanSchema), rateController.createRatePlan);
router.put('/admin/plans/:id', ...admin, validate(updateRatePlanSchema), rateController.updateRatePlan);
router.delete('/admin/plans/:id', ...admin, validate(rateIdParamSchema), rateController.deleteRatePlan);

// ── Admin date-specific pricing & restrictions ─────────────────
router.get('/admin/overrides', ...admin, rateController.listDateOverrides);
router.post('/admin/overrides', ...admin, validate(upsertDateOverrideSchema), rateController.upsertDateOverrides);
router.delete('/admin/overrides/:id', ...admin, validate(rateIdParamSchema), rateController.deleteDateOverride);

// ── Admin cancellation policies ────────────────────────────────
router.get('/admin/policies', ...admin, rateController.listAdminPolicies);
router.post('/admin/policies', ...admin, validate(createPolicySchema), rateController.createPolicy);
router.put('/admin/policies/:id', ...admin, validate(updatePolicySchema), rateController.updatePolicy);
router.delete('/admin/policies/:id', ...admin, validate(rateIdParamSchema), rateController.deletePolicy);

// ── Admin active holds monitor ─────────────────────────────────
router.get('/admin/holds', ...admin, rateController.listActiveHolds);

export default router;
