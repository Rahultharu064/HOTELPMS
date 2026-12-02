import { z } from 'zod';
export declare const createCouponSchema: z.ZodObject<{
    body: z.ZodObject<{
        code: z.ZodEffects<z.ZodString, string, string>;
        title: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        discountType: z.ZodDefault<z.ZodEnum<["percentage", "fixed"]>>;
        discountValue: z.ZodNumber;
        minBookingAmount: z.ZodOptional<z.ZodNumber>;
        maxDiscount: z.ZodOptional<z.ZodNumber>;
        usageLimit: z.ZodOptional<z.ZodNumber>;
        startsAt: z.ZodOptional<z.ZodString>;
        expiresAt: z.ZodOptional<z.ZodString>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        code: string;
        discountType: "fixed" | "percentage";
        discountValue: number;
        description?: string | undefined;
        title?: string | undefined;
        minBookingAmount?: number | undefined;
        maxDiscount?: number | undefined;
        usageLimit?: number | undefined;
        startsAt?: string | undefined;
        expiresAt?: string | undefined;
        isActive?: boolean | undefined;
    }, {
        code: string;
        discountValue: number;
        description?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        minBookingAmount?: number | undefined;
        maxDiscount?: number | undefined;
        usageLimit?: number | undefined;
        startsAt?: string | undefined;
        expiresAt?: string | undefined;
        isActive?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        code: string;
        discountType: "fixed" | "percentage";
        discountValue: number;
        description?: string | undefined;
        title?: string | undefined;
        minBookingAmount?: number | undefined;
        maxDiscount?: number | undefined;
        usageLimit?: number | undefined;
        startsAt?: string | undefined;
        expiresAt?: string | undefined;
        isActive?: boolean | undefined;
    };
}, {
    body: {
        code: string;
        discountValue: number;
        description?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        minBookingAmount?: number | undefined;
        maxDiscount?: number | undefined;
        usageLimit?: number | undefined;
        startsAt?: string | undefined;
        expiresAt?: string | undefined;
        isActive?: boolean | undefined;
    };
}>;
export declare const updateCouponSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        code: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
        title: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        discountType: z.ZodOptional<z.ZodEnum<["percentage", "fixed"]>>;
        discountValue: z.ZodOptional<z.ZodNumber>;
        minBookingAmount: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        maxDiscount: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        usageLimit: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        startsAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        expiresAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        description?: string | undefined;
        code?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        discountValue?: number | undefined;
        minBookingAmount?: number | null | undefined;
        maxDiscount?: number | null | undefined;
        usageLimit?: number | null | undefined;
        startsAt?: string | null | undefined;
        expiresAt?: string | null | undefined;
        isActive?: boolean | undefined;
    }, {
        description?: string | undefined;
        code?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        discountValue?: number | undefined;
        minBookingAmount?: number | null | undefined;
        maxDiscount?: number | null | undefined;
        usageLimit?: number | null | undefined;
        startsAt?: string | null | undefined;
        expiresAt?: string | null | undefined;
        isActive?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        description?: string | undefined;
        code?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        discountValue?: number | undefined;
        minBookingAmount?: number | null | undefined;
        maxDiscount?: number | null | undefined;
        usageLimit?: number | null | undefined;
        startsAt?: string | null | undefined;
        expiresAt?: string | null | undefined;
        isActive?: boolean | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        description?: string | undefined;
        code?: string | undefined;
        title?: string | undefined;
        discountType?: "fixed" | "percentage" | undefined;
        discountValue?: number | undefined;
        minBookingAmount?: number | null | undefined;
        maxDiscount?: number | null | undefined;
        usageLimit?: number | null | undefined;
        startsAt?: string | null | undefined;
        expiresAt?: string | null | undefined;
        isActive?: boolean | undefined;
    };
}>;
export declare const idParamSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
}, {
    params: {
        id: string;
    };
}>;
export declare const validateCouponSchema: z.ZodObject<{
    body: z.ZodObject<{
        code: z.ZodEffects<z.ZodString, string, string>;
        amount: z.ZodNumber;
        guestId: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        code: string;
        amount: number;
        guestId?: number | undefined;
    }, {
        code: string;
        amount: number;
        guestId?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        code: string;
        amount: number;
        guestId?: number | undefined;
    };
}, {
    body: {
        code: string;
        amount: number;
        guestId?: number | undefined;
    };
}>;
//# sourceMappingURL=couponValidation.d.ts.map