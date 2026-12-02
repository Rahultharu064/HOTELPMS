"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const couponController_1 = require("../controllers/couponController");
const validateMiddleware_1 = require("../middlewares/validateMiddleware");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const couponValidation_1 = require("../validation/couponValidation");
const router = (0, express_1.Router)();
const couponController = new couponController_1.CouponController();
// ── Public routes (guest website) ───────────────────────────────
router.get('/public', couponController.getPublicOffers);
router.post('/validate', (0, validateMiddleware_1.validate)(couponValidation_1.validateCouponSchema), couponController.validateCoupon);
// ── Admin management routes ─────────────────────────────────────
router.get('/', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager'), couponController.getAllCoupons);
router.post('/', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager'), (0, validateMiddleware_1.validate)(couponValidation_1.createCouponSchema), couponController.createCoupon);
router.get('/:id', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager'), (0, validateMiddleware_1.validate)(couponValidation_1.idParamSchema), couponController.getCouponById);
router.put('/:id', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager'), (0, validateMiddleware_1.validate)(couponValidation_1.updateCouponSchema), couponController.updateCoupon);
router.delete('/:id', adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)('superadmin', 'admin', 'manager'), (0, validateMiddleware_1.validate)(couponValidation_1.idParamSchema), couponController.deleteCoupon);
exports.default = router;
//# sourceMappingURL=couponRoute.js.map