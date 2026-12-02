import { MealPlan, PenaltyType, Prisma, RateAdjustmentType } from '@prisma/client';
export interface QuoteStayInput {
    roomId: number;
    checkIn: Date | string;
    checkOut: Date | string;
    adults?: number;
    children?: number;
    ratePlanId?: number | null;
    earlyCheckInRequested?: boolean;
    lateCheckOutRequested?: boolean;
    couponCode?: string;
    includeTaxesAndFees?: boolean;
}
export interface NightBreakdown {
    date: string;
    roomRate: number;
    extraPersonFee: number;
    total: number;
    overrideApplied: boolean;
    note?: string | null;
}
export interface StayQuote {
    roomId: number;
    roomTypeId: number;
    roomNumber: string;
    roomName: string;
    roomTypeName: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    occupancy: {
        adults: number;
        children: number;
        includedAdults: number;
        includedChildren: number;
        extraAdults: number;
        extraChildren: number;
    };
    ratePlan: {
        id: number;
        code: string;
        name: string;
        mealPlan: MealPlan;
    } | null;
    cancellationPolicy: {
        id: number;
        name: string;
        description: string | null;
        isRefundable: boolean;
        freeCancelHours: number;
        penaltyType: PenaltyType;
        penaltyValue: number;
    } | null;
    nightlyBreakdown: NightBreakdown[];
    baseRoomTotal: number;
    extraPersonCharge: number;
    earlyCheckInRequested: boolean;
    earlyCheckInFee: number;
    lateCheckOutRequested: boolean;
    lateCheckOutFee: number;
    subtotal: number;
    serviceChargeAmount: number;
    taxAmount: number;
    preDiscountTotal: number;
    discountAmount: number;
    couponCode: string | null;
    couponId: number | null;
    grandTotal: number;
}
export declare class PricingService {
    private couponService;
    quoteStay(input: QuoteStayInput): Promise<StayQuote>;
    /**
     * Evaluates cancellation penalty & refundable amount against the booking's policy.
     */
    computeCancellationOutcome(bookingId: number, now?: Date): Promise<{
        bookingId: number;
        bookingNumber: string;
        totalAmount: number;
        completedPaid: number;
        hoursUntilCheckIn: number;
        isFreeCancellation: boolean;
        penaltyAmount: number;
        refundableAmount: number;
        policy: {
            id: number;
            name: string;
            isRefundable: boolean;
            freeCancelHours: number;
            penaltyType: import(".prisma/client").$Enums.PenaltyType;
            penaltyValue: number;
        } | null;
    }>;
    listRatePlans(filters?: {
        roomTypeId?: number;
        activeOnly?: boolean;
        publicOnly?: boolean;
    }): Promise<({
        roomType: {
            id: number;
            name: string;
        } | null;
        cancellationPolicy: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            isActive: boolean;
            isDefault: boolean;
            isRefundable: boolean;
            freeCancelHours: number;
            penaltyType: import(".prisma/client").$Enums.PenaltyType;
            penaltyValue: Prisma.Decimal;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        baseAdults: number;
        baseChildren: number;
        extraAdultCharge: Prisma.Decimal | null;
        extraChildCharge: Prisma.Decimal | null;
        earlyCheckInFee: Prisma.Decimal | null;
        lateCheckOutFee: Prisma.Decimal | null;
        roomTypeId: number | null;
        code: string;
        isActive: boolean;
        cancellationPolicyId: number | null;
        isDefault: boolean;
        mealPlan: import(".prisma/client").$Enums.MealPlan;
        priceAdjustmentType: import(".prisma/client").$Enums.RateAdjustmentType;
        priceAdjustmentValue: Prisma.Decimal;
        minStayNights: number;
        maxStayNights: number | null;
        isPublic: boolean;
        validFrom: Date | null;
        validTo: Date | null;
    })[]>;
    createRatePlan(data: {
        code: string;
        name: string;
        description?: string | null;
        roomTypeId?: number | null;
        cancellationPolicyId?: number | null;
        mealPlan?: MealPlan;
        priceAdjustmentType?: RateAdjustmentType;
        priceAdjustmentValue?: number;
        baseAdults?: number;
        baseChildren?: number;
        extraAdultCharge?: number | null;
        extraChildCharge?: number | null;
        minStayNights?: number;
        maxStayNights?: number | null;
        earlyCheckInFee?: number | null;
        lateCheckOutFee?: number | null;
        isPublic?: boolean;
        isDefault?: boolean;
        isActive?: boolean;
        validFrom?: string | null;
        validTo?: string | null;
    }): Promise<{
        roomType: {
            id: number;
            name: string;
        } | null;
        cancellationPolicy: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            isActive: boolean;
            isDefault: boolean;
            isRefundable: boolean;
            freeCancelHours: number;
            penaltyType: import(".prisma/client").$Enums.PenaltyType;
            penaltyValue: Prisma.Decimal;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        baseAdults: number;
        baseChildren: number;
        extraAdultCharge: Prisma.Decimal | null;
        extraChildCharge: Prisma.Decimal | null;
        earlyCheckInFee: Prisma.Decimal | null;
        lateCheckOutFee: Prisma.Decimal | null;
        roomTypeId: number | null;
        code: string;
        isActive: boolean;
        cancellationPolicyId: number | null;
        isDefault: boolean;
        mealPlan: import(".prisma/client").$Enums.MealPlan;
        priceAdjustmentType: import(".prisma/client").$Enums.RateAdjustmentType;
        priceAdjustmentValue: Prisma.Decimal;
        minStayNights: number;
        maxStayNights: number | null;
        isPublic: boolean;
        validFrom: Date | null;
        validTo: Date | null;
    }>;
    updateRatePlan(id: number, data: Partial<Parameters<PricingService['createRatePlan']>[0]>): Promise<{
        roomType: {
            id: number;
            name: string;
        } | null;
        cancellationPolicy: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            isActive: boolean;
            isDefault: boolean;
            isRefundable: boolean;
            freeCancelHours: number;
            penaltyType: import(".prisma/client").$Enums.PenaltyType;
            penaltyValue: Prisma.Decimal;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        baseAdults: number;
        baseChildren: number;
        extraAdultCharge: Prisma.Decimal | null;
        extraChildCharge: Prisma.Decimal | null;
        earlyCheckInFee: Prisma.Decimal | null;
        lateCheckOutFee: Prisma.Decimal | null;
        roomTypeId: number | null;
        code: string;
        isActive: boolean;
        cancellationPolicyId: number | null;
        isDefault: boolean;
        mealPlan: import(".prisma/client").$Enums.MealPlan;
        priceAdjustmentType: import(".prisma/client").$Enums.RateAdjustmentType;
        priceAdjustmentValue: Prisma.Decimal;
        minStayNights: number;
        maxStayNights: number | null;
        isPublic: boolean;
        validFrom: Date | null;
        validTo: Date | null;
    }>;
    deleteRatePlan(id: number): Promise<{
        message: string;
    }>;
    listDateOverrides(filters?: {
        roomTypeId?: number;
        ratePlanId?: number;
        startDate?: Date;
        endDate?: Date;
    }): Promise<({
        roomType: {
            id: number;
            name: string;
        };
        ratePlan: {
            id: number;
            name: string;
            code: string;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        extraAdultCharge: Prisma.Decimal | null;
        extraChildCharge: Prisma.Decimal | null;
        roomTypeId: number;
        date: Date;
        price: Prisma.Decimal | null;
        ratePlanId: number | null;
        minStayNights: number | null;
        maxStayNights: number | null;
        isClosed: boolean;
        note: string | null;
    })[]>;
    upsertDateOverrides(data: {
        roomTypeId: number;
        ratePlanId?: number | null;
        startDate: string;
        endDate?: string;
        price?: number | null;
        extraAdultCharge?: number | null;
        extraChildCharge?: number | null;
        minStayNights?: number | null;
        maxStayNights?: number | null;
        isClosed?: boolean;
        note?: string | null;
    }): Promise<{
        count: number;
        overrides: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            extraAdultCharge: Prisma.Decimal | null;
            extraChildCharge: Prisma.Decimal | null;
            roomTypeId: number;
            date: Date;
            price: Prisma.Decimal | null;
            ratePlanId: number | null;
            minStayNights: number | null;
            maxStayNights: number | null;
            isClosed: boolean;
            note: string | null;
        }[];
    }>;
    deleteDateOverride(id: number): Promise<{
        message: string;
    }>;
    listCancellationPolicies(activeOnly?: boolean): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        isActive: boolean;
        isDefault: boolean;
        isRefundable: boolean;
        freeCancelHours: number;
        penaltyType: import(".prisma/client").$Enums.PenaltyType;
        penaltyValue: Prisma.Decimal;
    }[]>;
    createCancellationPolicy(data: {
        name: string;
        description?: string | null;
        isRefundable?: boolean;
        freeCancelHours?: number;
        penaltyType?: PenaltyType;
        penaltyValue?: number;
        isDefault?: boolean;
        isActive?: boolean;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        isActive: boolean;
        isDefault: boolean;
        isRefundable: boolean;
        freeCancelHours: number;
        penaltyType: import(".prisma/client").$Enums.PenaltyType;
        penaltyValue: Prisma.Decimal;
    }>;
    updateCancellationPolicy(id: number, data: Partial<Parameters<PricingService['createCancellationPolicy']>[0]>): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        isActive: boolean;
        isDefault: boolean;
        isRefundable: boolean;
        freeCancelHours: number;
        penaltyType: import(".prisma/client").$Enums.PenaltyType;
        penaltyValue: Prisma.Decimal;
    }>;
    deleteCancellationPolicy(id: number): Promise<{
        message: string;
    }>;
}
export declare const pricingService: PricingService;
//# sourceMappingURL=pricingService.d.ts.map