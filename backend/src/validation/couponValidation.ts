import { z } from 'zod';

export const createCouponSchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(3, 'Coupon code must be at least 3 characters')
      .max(50)
      .transform((v) => v.trim().toUpperCase()),
    title: z.string().max(150).optional(),
    description: z.string().max(255).optional(),
    discountType: z.enum(['percentage', 'fixed']).default('percentage'),
    discountValue: z.number().positive('Discount value must be greater than 0'),
    minBookingAmount: z.number().min(0).optional(),
    maxDiscount: z.number().positive().optional(),
    usageLimit: z.number().int().positive().optional(),
    startsAt: z.string().datetime().optional(),
    expiresAt: z.string().datetime().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateCouponSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
  }),
  body: z.object({
    code: z
      .string()
      .min(3)
      .max(50)
      .transform((v) => v.trim().toUpperCase())
      .optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(255).optional(),
    discountType: z.enum(['percentage', 'fixed']).optional(),
    discountValue: z.number().positive().optional(),
    minBookingAmount: z.number().min(0).nullable().optional(),
    maxDiscount: z.number().positive().nullable().optional(),
    usageLimit: z.number().int().positive().nullable().optional(),
    startsAt: z.string().datetime().nullable().optional(),
    expiresAt: z.string().datetime().nullable().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
  }),
});

export const validateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'Coupon code is required').transform((v) => v.trim().toUpperCase()),
    amount: z.number().min(0, 'Amount must be a positive number'),
    guestId: z.number().int().positive().optional(),
  }),
});
