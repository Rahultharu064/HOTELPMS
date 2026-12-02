import { z } from 'zod';

export const rateIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
  }),
});

export const quoteStaySchema = z.object({
  body: z.object({
    roomId: z.number().int().positive(),
    checkIn: z.string().datetime(),
    checkOut: z.string().datetime(),
    adults: z.number().int().min(1).default(1),
    children: z.number().int().min(0).default(0),
    ratePlanId: z.number().int().positive().nullable().optional(),
    earlyCheckInRequested: z.boolean().optional(),
    lateCheckOutRequested: z.boolean().optional(),
    couponCode: z.string().max(50).optional(),
    includeTaxesAndFees: z.boolean().optional(),
  }),
});

export const createHoldSchema = z.object({
  body: z.object({
    roomId: z.number().int().positive(),
    ratePlanId: z.number().int().positive().nullable().optional(),
    checkIn: z.string().datetime(),
    checkOut: z.string().datetime(),
    adults: z.number().int().min(1).default(1),
    children: z.number().int().min(0).default(0),
    guestEmail: z.string().email().optional(),
    sessionKey: z.string().max(120).optional(),
    existingHoldToken: z.string().max(100).optional(),
    ttlMinutes: z.number().int().min(2).max(30).optional(),
  }),
});

export const holdTokenParamSchema = z.object({
  params: z.object({
    token: z.string().min(4).max(100),
  }),
});

const mealPlanEnum = z.enum(['room_only', 'breakfast', 'half_board', 'full_board']);
const adjTypeEnum = z.enum(['percentage', 'fixed_delta', 'fixed_rate']);
const penaltyTypeEnum = z.enum(['percentage', 'first_night', 'fixed', 'full']);

export const createRatePlanSchema = z.object({
  body: z.object({
    code: z.string().trim().min(2).max(40),
    name: z.string().trim().min(2).max(120),
    description: z.string().max(1000).nullable().optional(),
    roomTypeId: z.number().int().positive().nullable().optional(),
    cancellationPolicyId: z.number().int().positive().nullable().optional(),
    mealPlan: mealPlanEnum.optional(),
    priceAdjustmentType: adjTypeEnum.optional(),
    priceAdjustmentValue: z.number().optional(),
    baseAdults: z.number().int().min(1).optional(),
    baseChildren: z.number().int().min(0).optional(),
    extraAdultCharge: z.number().min(0).nullable().optional(),
    extraChildCharge: z.number().min(0).nullable().optional(),
    minStayNights: z.number().int().min(1).optional(),
    maxStayNights: z.number().int().min(1).nullable().optional(),
    earlyCheckInFee: z.number().min(0).nullable().optional(),
    lateCheckOutFee: z.number().min(0).nullable().optional(),
    isPublic: z.boolean().optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
    validFrom: z.string().nullable().optional(),
    validTo: z.string().nullable().optional(),
  }),
});

export const updateRatePlanSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: createRatePlanSchema.shape.body.partial(),
});

export const upsertDateOverrideSchema = z.object({
  body: z.object({
    roomTypeId: z.number().int().positive(),
    ratePlanId: z.number().int().positive().nullable().optional(),
    startDate: z.string().min(8),
    endDate: z.string().min(8).optional(),
    price: z.number().min(0).nullable().optional(),
    extraAdultCharge: z.number().min(0).nullable().optional(),
    extraChildCharge: z.number().min(0).nullable().optional(),
    minStayNights: z.number().int().min(1).nullable().optional(),
    maxStayNights: z.number().int().min(1).nullable().optional(),
    isClosed: z.boolean().optional(),
    note: z.string().max(255).nullable().optional(),
  }),
});

export const createPolicySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().max(1000).nullable().optional(),
    isRefundable: z.boolean().optional(),
    freeCancelHours: z.number().int().min(0).optional(),
    penaltyType: penaltyTypeEnum.optional(),
    penaltyValue: z.number().min(0).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updatePolicySchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: createPolicySchema.shape.body.partial(),
});
