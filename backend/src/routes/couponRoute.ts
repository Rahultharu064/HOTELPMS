import { Router } from 'express';
import { CouponController } from '../controllers/couponController';
import { validate } from '../middlewares/validateMiddleware';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';
import {
  createCouponSchema,
  updateCouponSchema,
  idParamSchema,
  validateCouponSchema,
} from '../validation/couponValidation';

const router = Router();
const couponController = new CouponController();

// ── Public routes (guest website) ───────────────────────────────
router.get('/public', couponController.getPublicOffers);
router.post('/validate', validate(validateCouponSchema), couponController.validateCoupon);

// ── Admin management routes ─────────────────────────────────────
router.get(
  '/',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager') as any,
  couponController.getAllCoupons
);

router.post(
  '/',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager') as any,
  validate(createCouponSchema),
  couponController.createCoupon
);

router.get(
  '/:id',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager') as any,
  validate(idParamSchema),
  couponController.getCouponById
);

router.put(
  '/:id',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager') as any,
  validate(updateCouponSchema),
  couponController.updateCoupon
);

router.delete(
  '/:id',
  authenticateAdmin as any,
  authorizeRoles('superadmin', 'admin', 'manager') as any,
  validate(idParamSchema),
  couponController.deleteCoupon
);

export default router;
