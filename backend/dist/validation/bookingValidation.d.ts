import { z } from 'zod';
export declare const createBookingSchema: z.ZodObject<{
    body: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodObject<{
        idempotencyKey: z.ZodOptional<z.ZodString>;
        holdToken: z.ZodOptional<z.ZodString>;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        earlyCheckInRequested: z.ZodOptional<z.ZodBoolean>;
        lateCheckOutRequested: z.ZodOptional<z.ZodBoolean>;
        guestId: z.ZodOptional<z.ZodNumber>;
        guestDetails: z.ZodOptional<z.ZodObject<{
            firstName: z.ZodString;
            lastName: z.ZodString;
            email: z.ZodString;
            phone: z.ZodString;
            nationality: z.ZodOptional<z.ZodString>;
            idType: z.ZodOptional<z.ZodEnum<["passport", "driving_license", "national_id", "citizenship", "other"]>>;
            idNumber: z.ZodOptional<z.ZodString>;
            idProofImage: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        }, {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        }>>;
        roomId: z.ZodNumber;
        checkIn: z.ZodString;
        checkOut: z.ZodString;
        adults: z.ZodDefault<z.ZodNumber>;
        children: z.ZodDefault<z.ZodNumber>;
        status: z.ZodOptional<z.ZodEnum<[string, ...string[]]>>;
        source: z.ZodOptional<z.ZodEnum<["direct", "ota", "walk_in", "corporate"]>>;
        specialRequests: z.ZodOptional<z.ZodString>;
        couponCode: z.ZodOptional<z.ZodString>;
        payment: z.ZodOptional<z.ZodObject<{
            amount: z.ZodNumber;
            method: z.ZodEnum<["cash", "esewa", "khalti"]>;
            transactionId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        }, {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }>, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }>, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }>, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }, {
        roomId: number;
        checkIn: string;
        checkOut: string;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    };
}, {
    body: {
        roomId: number;
        checkIn: string;
        checkOut: string;
        payment?: {
            method: "cash" | "esewa" | "khalti";
            amount: number;
            transactionId?: string | undefined;
        } | undefined;
        status?: string | undefined;
        guestId?: number | undefined;
        idempotencyKey?: string | undefined;
        ratePlanId?: number | null | undefined;
        holdToken?: string | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        couponCode?: string | undefined;
        source?: "direct" | "ota" | "walk_in" | "corporate" | undefined;
        specialRequests?: string | undefined;
        guestDetails?: {
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            idType?: "other" | "passport" | "driving_license" | "national_id" | "citizenship" | undefined;
            idNumber?: string | undefined;
            idProofImage?: string | undefined;
            nationality?: string | undefined;
        } | undefined;
    };
}>;
export declare const updateBookingSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        roomId: z.ZodOptional<z.ZodNumber>;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        checkIn: z.ZodOptional<z.ZodString>;
        checkOut: z.ZodOptional<z.ZodString>;
        adults: z.ZodOptional<z.ZodNumber>;
        children: z.ZodOptional<z.ZodNumber>;
        earlyCheckInRequested: z.ZodOptional<z.ZodBoolean>;
        lateCheckOutRequested: z.ZodOptional<z.ZodBoolean>;
        specialRequests: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        roomId?: number | undefined;
        checkIn?: string | undefined;
        checkOut?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        specialRequests?: string | undefined;
    }, {
        roomId?: number | undefined;
        checkIn?: string | undefined;
        checkOut?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        specialRequests?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        roomId?: number | undefined;
        checkIn?: string | undefined;
        checkOut?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        specialRequests?: string | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        roomId?: number | undefined;
        checkIn?: string | undefined;
        checkOut?: string | undefined;
        ratePlanId?: number | null | undefined;
        adults?: number | undefined;
        children?: number | undefined;
        earlyCheckInRequested?: boolean | undefined;
        lateCheckOutRequested?: boolean | undefined;
        specialRequests?: string | undefined;
    };
}>;
export declare const changeRoomSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        newRoomId: z.ZodNumber;
        ratePlanId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        reason: z.ZodOptional<z.ZodString>;
        waivePriceDelta: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        newRoomId: number;
        ratePlanId?: number | null | undefined;
        reason?: string | undefined;
        waivePriceDelta?: boolean | undefined;
    }, {
        newRoomId: number;
        ratePlanId?: number | null | undefined;
        reason?: string | undefined;
        waivePriceDelta?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        newRoomId: number;
        ratePlanId?: number | null | undefined;
        reason?: string | undefined;
        waivePriceDelta?: boolean | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        newRoomId: number;
        ratePlanId?: number | null | undefined;
        reason?: string | undefined;
        waivePriceDelta?: boolean | undefined;
    };
}>;
export declare const getBookingsSchema: z.ZodObject<{
    query: z.ZodObject<{
        page: z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>;
        limit: z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>;
        status: z.ZodOptional<z.ZodEnum<[string, ...string[]]>>;
        guestId: z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>;
        roomId: z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>;
        startDate: z.ZodOptional<z.ZodString>;
        endDate: z.ZodOptional<z.ZodString>;
        search: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        search?: string | undefined;
        page?: number | undefined;
        limit?: number | undefined;
        status?: string | undefined;
        roomId?: number | undefined;
        guestId?: number | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    }, {
        search?: string | undefined;
        page?: string | undefined;
        limit?: string | undefined;
        status?: string | undefined;
        roomId?: string | undefined;
        guestId?: string | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    query: {
        search?: string | undefined;
        page?: number | undefined;
        limit?: number | undefined;
        status?: string | undefined;
        roomId?: number | undefined;
        guestId?: number | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    };
}, {
    query: {
        search?: string | undefined;
        page?: string | undefined;
        limit?: string | undefined;
        status?: string | undefined;
        roomId?: string | undefined;
        guestId?: string | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    };
}>;
export declare const updateBookingStatusSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        status: z.ZodEnum<[string, ...string[]]>;
    }, "strip", z.ZodTypeAny, {
        status: string;
    }, {
        status: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        status: string;
    };
}, {
    params: {
        id: string;
    };
    body: {
        status: string;
    };
}>;
export declare const cancelBookingSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodDefault<z.ZodOptional<z.ZodObject<{
        reason: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        reason?: string | undefined;
    }, {
        reason?: string | undefined;
    }>>>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        reason?: string | undefined;
    };
}, {
    params: {
        id: string;
    };
    body?: {
        reason?: string | undefined;
    } | undefined;
}>;
//# sourceMappingURL=bookingValidation.d.ts.map