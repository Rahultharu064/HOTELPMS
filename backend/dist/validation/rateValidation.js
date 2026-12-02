"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePolicySchema = exports.createPolicySchema = exports.upsertDateOverrideSchema = exports.updateRatePlanSchema = exports.createRatePlanSchema = exports.holdTokenParamSchema = exports.createHoldSchema = exports.quoteStaySchema = exports.rateIdParamSchema = void 0;
const zod_1 = require("zod");
exports.rateIdParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
});
exports.quoteStaySchema = zod_1.z.object({
    body: zod_1.z.object({
        roomId: zod_1.z.number().int().positive(),
        checkIn: zod_1.z.string().datetime(),
        checkOut: zod_1.z.string().datetime(),
        adults: zod_1.z.number().int().min(1).default(1),
        children: zod_1.z.number().int().min(0).default(0),
        ratePlanId: zod_1.z.number().int().positive().nullable().optional(),
        earlyCheckInRequested: zod_1.z.boolean().optional(),
        lateCheckOutRequested: zod_1.z.boolean().optional(),
        couponCode: zod_1.z.string().max(50).optional(),
        includeTaxesAndFees: zod_1.z.boolean().optional(),
    }),
});
exports.createHoldSchema = zod_1.z.object({
    body: zod_1.z.object({
        roomId: zod_1.z.number().int().positive(),
        ratePlanId: zod_1.z.number().int().positive().nullable().optional(),
        checkIn: zod_1.z.string().datetime(),
        checkOut: zod_1.z.string().datetime(),
        adults: zod_1.z.number().int().min(1).default(1),
        children: zod_1.z.number().int().min(0).default(0),
        guestEmail: zod_1.z.string().email().optional(),
        sessionKey: zod_1.z.string().max(120).optional(),
        existingHoldToken: zod_1.z.string().max(100).optional(),
        ttlMinutes: zod_1.z.number().int().min(2).max(30).optional(),
    }),
});
exports.holdTokenParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        token: zod_1.z.string().min(4).max(100),
    }),
});
const mealPlanEnum = zod_1.z.enum(['room_only', 'breakfast', 'half_board', 'full_board']);
const adjTypeEnum = zod_1.z.enum(['percentage', 'fixed_delta', 'fixed_rate']);
const penaltyTypeEnum = zod_1.z.enum(['percentage', 'first_night', 'fixed', 'full']);
exports.createRatePlanSchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z.string().trim().min(2).max(40),
        name: zod_1.z.string().trim().min(2).max(120),
        description: zod_1.z.string().max(1000).nullable().optional(),
        roomTypeId: zod_1.z.number().int().positive().nullable().optional(),
        cancellationPolicyId: zod_1.z.number().int().positive().nullable().optional(),
        mealPlan: mealPlanEnum.optional(),
        priceAdjustmentType: adjTypeEnum.optional(),
        priceAdjustmentValue: zod_1.z.number().optional(),
        baseAdults: zod_1.z.number().int().min(1).optional(),
        baseChildren: zod_1.z.number().int().min(0).optional(),
        extraAdultCharge: zod_1.z.number().min(0).nullable().optional(),
        extraChildCharge: zod_1.z.number().min(0).nullable().optional(),
        minStayNights: zod_1.z.number().int().min(1).optional(),
        maxStayNights: zod_1.z.number().int().min(1).nullable().optional(),
        earlyCheckInFee: zod_1.z.number().min(0).nullable().optional(),
        lateCheckOutFee: zod_1.z.number().min(0).nullable().optional(),
        isPublic: zod_1.z.boolean().optional(),
        isDefault: zod_1.z.boolean().optional(),
        isActive: zod_1.z.boolean().optional(),
        validFrom: zod_1.z.string().nullable().optional(),
        validTo: zod_1.z.string().nullable().optional(),
    }),
});
exports.updateRatePlanSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: exports.createRatePlanSchema.shape.body.partial(),
});
exports.upsertDateOverrideSchema = zod_1.z.object({
    body: zod_1.z.object({
        roomTypeId: zod_1.z.number().int().positive(),
        ratePlanId: zod_1.z.number().int().positive().nullable().optional(),
        startDate: zod_1.z.string().min(8),
        endDate: zod_1.z.string().min(8).optional(),
        price: zod_1.z.number().min(0).nullable().optional(),
        extraAdultCharge: zod_1.z.number().min(0).nullable().optional(),
        extraChildCharge: zod_1.z.number().min(0).nullable().optional(),
        minStayNights: zod_1.z.number().int().min(1).nullable().optional(),
        maxStayNights: zod_1.z.number().int().min(1).nullable().optional(),
        isClosed: zod_1.z.boolean().optional(),
        note: zod_1.z.string().max(255).nullable().optional(),
    }),
});
exports.createPolicySchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(120),
        description: zod_1.z.string().max(1000).nullable().optional(),
        isRefundable: zod_1.z.boolean().optional(),
        freeCancelHours: zod_1.z.number().int().min(0).optional(),
        penaltyType: penaltyTypeEnum.optional(),
        penaltyValue: zod_1.z.number().min(0).optional(),
        isDefault: zod_1.z.boolean().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
exports.updatePolicySchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: exports.createPolicySchema.shape.body.partial(),
});
//# sourceMappingURL=rateValidation.js.map