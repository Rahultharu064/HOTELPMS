"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCouponSchema = exports.idParamSchema = exports.updateCouponSchema = exports.createCouponSchema = void 0;
const zod_1 = require("zod");
exports.createCouponSchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z
            .string()
            .min(3, 'Coupon code must be at least 3 characters')
            .max(50)
            .transform((v) => v.trim().toUpperCase()),
        title: zod_1.z.string().max(150).optional(),
        description: zod_1.z.string().max(255).optional(),
        discountType: zod_1.z.enum(['percentage', 'fixed']).default('percentage'),
        discountValue: zod_1.z.number().positive('Discount value must be greater than 0'),
        minBookingAmount: zod_1.z.number().min(0).optional(),
        maxDiscount: zod_1.z.number().positive().optional(),
        usageLimit: zod_1.z.number().int().positive().optional(),
        startsAt: zod_1.z.string().datetime().optional(),
        expiresAt: zod_1.z.string().datetime().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
exports.updateCouponSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
    body: zod_1.z.object({
        code: zod_1.z
            .string()
            .min(3)
            .max(50)
            .transform((v) => v.trim().toUpperCase())
            .optional(),
        title: zod_1.z.string().max(150).optional(),
        description: zod_1.z.string().max(255).optional(),
        discountType: zod_1.z.enum(['percentage', 'fixed']).optional(),
        discountValue: zod_1.z.number().positive().optional(),
        minBookingAmount: zod_1.z.number().min(0).nullable().optional(),
        maxDiscount: zod_1.z.number().positive().nullable().optional(),
        usageLimit: zod_1.z.number().int().positive().nullable().optional(),
        startsAt: zod_1.z.string().datetime().nullable().optional(),
        expiresAt: zod_1.z.string().datetime().nullable().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
exports.idParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
});
exports.validateCouponSchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z.string().min(1, 'Coupon code is required').transform((v) => v.trim().toUpperCase()),
        amount: zod_1.z.number().min(0, 'Amount must be a positive number'),
        guestId: zod_1.z.number().int().positive().optional(),
    }),
});
//# sourceMappingURL=couponValidation.js.map