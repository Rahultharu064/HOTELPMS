import { z } from 'zod';
export declare const rateIdParamSchema: z.ZodObject<{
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
export declare const quoteStaySchema: z.ZodObject<{
    body: z.ZodObject<{
        roomId: z.ZodNumber;
        checkIn: z.ZodString;
        checkOut: z.ZodString;
        adults: z.ZodDefault<z.ZodNumber>;
        children: z.ZodDefault<z.ZodNumber>;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        earlyCheckInRequested: z.ZodOptional<z.ZodBoolean>;
        lateCheckOutRequested: z.ZodOptional<z.ZodBoolean>;
        couponCode: z.ZodOptional<z.ZodString>;
        includeTaxesAndFees: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        ratePlanId?: number | null | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        includeTaxesAndFees?: boolean | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        includeTaxesAndFees?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        ratePlanId?: number | null | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        includeTaxesAndFees?: boolean | undefined;
    };
}, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        includeTaxesAndFees?: boolean | undefined;
    };
}>;
export declare const createHoldSchema: z.ZodObject<{
    body: z.ZodObject<{
        roomId: z.ZodNumber;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        checkIn: z.ZodString;
        checkOut: z.ZodString;
        adults: z.ZodDefault<z.ZodNumber>;
        children: z.ZodDefault<z.ZodNumber>;
        guestEmail: z.ZodOptional<z.ZodString>;
        sessionKey: z.ZodOptional<z.ZodString>;
        existingHoldToken: z.ZodOptional<z.ZodString>;
        ttlMinutes: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        sessionKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        guestEmail?: string | undefined;
        existingHoldToken?: string | undefined;
        ttlMinutes?: number | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        sessionKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        guestEmail?: string | undefined;
        existingHoldToken?: string | undefined;
        ttlMinutes?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        sessionKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        guestEmail?: string | undefined;
        existingHoldToken?: string | undefined;
        ttlMinutes?: number | undefined;
    };
}, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        sessionKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        guestEmail?: string | undefined;
        existingHoldToken?: string | undefined;
        ttlMinutes?: number | undefined;
    };
}>;
export declare const holdTokenParamSchema: z.ZodObject<{
    params: z.ZodObject<{
        token: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        token: string;
    }, {
        token: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        token: string;
    };
}, {
    params: {
        token: string;
    };
}>;
export declare const createRatePlanSchema: z.ZodObject<{
    body: z.ZodObject<{
        code: z.ZodString;
        name: z.ZodString;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        roomTypeId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        cancellationPolicyId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        mealPlan: z.ZodOptional<z.ZodEnum<["room_only", "breakfast", "half_board", "full_board"]>>;
        priceAdjustmentType: z.ZodOptional<z.ZodEnum<["percentage", "fixed_delta", "fixed_rate"]>>;
        priceAdjustmentValue: z.ZodOptional<z.ZodNumber>;
        baseAdults: z.ZodOptional<z.ZodNumber>;
        baseChildren: z.ZodOptional<z.ZodNumber>;
        extraAdultCharge: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        extraChildCharge: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        minStayNights: z.ZodOptional<z.ZodNumber>;
        maxStayNights: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        earlyCheckInFee: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        lateCheckOutFee: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        isPublic: z.ZodOptional<z.ZodBoolean>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
        isActive: z.ZodOptional<z.ZodBoolean>;
        validFrom: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        validTo: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        code: string;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    }, {
        name: string;
        code: string;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        code: string;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    };
}, {
    body: {
        name: string;
        code: string;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    };
}>;
export declare const updateRatePlanSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        code: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
        roomTypeId: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        cancellationPolicyId: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        mealPlan: z.ZodOptional<z.ZodOptional<z.ZodEnum<["room_only", "breakfast", "half_board", "full_board"]>>>;
        priceAdjustmentType: z.ZodOptional<z.ZodOptional<z.ZodEnum<["percentage", "fixed_delta", "fixed_rate"]>>>;
        priceAdjustmentValue: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        baseAdults: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        baseChildren: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        extraAdultCharge: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        extraChildCharge: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        minStayNights: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        maxStayNights: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        earlyCheckInFee: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        lateCheckOutFee: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
        isPublic: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
        isDefault: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
        isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
        validFrom: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
        validTo: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        code?: string | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    }, {
        name?: string | undefined;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        code?: string | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        code?: string | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        baseAdults?: number | undefined;
        baseChildren?: number | undefined;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        earlyCheckInFee?: number | null | undefined;
        lateCheckOutFee?: number | null | undefined;
        roomTypeId?: number | null | undefined;
        code?: string | undefined;
        isActive?: boolean | undefined;
        cancellationPolicyId?: number | null | undefined;
        isDefault?: boolean | undefined;
        mealPlan?: "room_only" | "breakfast" | "half_board" | "full_board" | undefined;
        priceAdjustmentType?: "percentage" | "fixed_delta" | "fixed_rate" | undefined;
        priceAdjustmentValue?: number | undefined;
        minStayNights?: number | undefined;
        maxStayNights?: number | null | undefined;
        isPublic?: boolean | undefined;
        validFrom?: string | null | undefined;
        validTo?: string | null | undefined;
    };
}>;
export declare const upsertDateOverrideSchema: z.ZodObject<{
    body: z.ZodObject<{
        roomTypeId: z.ZodNumber;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        startDate: z.ZodString;
        endDate: z.ZodOptional<z.ZodString>;
        price: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        extraAdultCharge: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        extraChildCharge: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        minStayNights: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        maxStayNights: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        isClosed: z.ZodOptional<z.ZodBoolean>;
        note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        roomTypeId: number;
        startDate: string;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        price?: number | null | undefined;
        ratePlanId?: number | null | undefined;
        minStayNights?: number | null | undefined;
        maxStayNights?: number | null | undefined;
        isClosed?: boolean | undefined;
        note?: string | null | undefined;
        endDate?: string | undefined;
    }, {
        roomTypeId: number;
        startDate: string;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        price?: number | null | undefined;
        ratePlanId?: number | null | undefined;
        minStayNights?: number | null | undefined;
        maxStayNights?: number | null | undefined;
        isClosed?: boolean | undefined;
        note?: string | null | undefined;
        endDate?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        roomTypeId: number;
        startDate: string;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        price?: number | null | undefined;
        ratePlanId?: number | null | undefined;
        minStayNights?: number | null | undefined;
        maxStayNights?: number | null | undefined;
        isClosed?: boolean | undefined;
        note?: string | null | undefined;
        endDate?: string | undefined;
    };
}, {
    body: {
        roomTypeId: number;
        startDate: string;
        extraAdultCharge?: number | null | undefined;
        extraChildCharge?: number | null | undefined;
        price?: number | null | undefined;
        ratePlanId?: number | null | undefined;
        minStayNights?: number | null | undefined;
        maxStayNights?: number | null | undefined;
        isClosed?: boolean | undefined;
        note?: string | null | undefined;
        endDate?: string | undefined;
    };
}>;
export declare const createPolicySchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isRefundable: z.ZodOptional<z.ZodBoolean>;
        freeCancelHours: z.ZodOptional<z.ZodNumber>;
        penaltyType: z.ZodOptional<z.ZodEnum<["percentage", "first_night", "fixed", "full"]>>;
        penaltyValue: z.ZodOptional<z.ZodNumber>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    }, {
        name: string;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    };
}, {
    body: {
        name: string;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    };
}>;
export declare const updatePolicySchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
        isRefundable: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
        freeCancelHours: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        penaltyType: z.ZodOptional<z.ZodOptional<z.ZodEnum<["percentage", "first_night", "fixed", "full"]>>>;
        penaltyValue: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        isDefault: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
        isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    }, {
        name?: string | undefined;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        isActive?: boolean | undefined;
        isDefault?: boolean | undefined;
        isRefundable?: boolean | undefined;
        freeCancelHours?: number | undefined;
        penaltyType?: "fixed" | "percentage" | "first_night" | "full" | undefined;
        penaltyValue?: number | undefined;
    };
}>;
//# sourceMappingURL=rateValidation.d.ts.map