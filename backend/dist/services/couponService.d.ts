import { Prisma, Coupon } from '@prisma/client';
export interface DiscountResult {
    coupon: Coupon;
    discountAmount: number;
    finalAmount: number;
}
export declare class CouponService {
    /**
     * Compute the discount for a given base amount using a coupon's rules.
     */
    private computeDiscount;
    /**
     * Validate a coupon code against an order amount and return the discount.
     * Throws ApiError for any invalid/expired/ineligible coupon.
     */
    validateCoupon(code: string, amount: number): Promise<DiscountResult>;
    getPublicOffers(): Promise<{
        id: number;
        description: string | null;
        code: string;
        title: string | null;
        discountType: import(".prisma/client").$Enums.DiscountType;
        discountValue: Prisma.Decimal;
        minBookingAmount: Prisma.Decimal | null;
        maxDiscount: Prisma.Decimal | null;
        expiresAt: Date | null;
    }[]>;
    getAllCoupons(): Promise<({
        _count: {
            redemptions: number;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        title: string | null;
        discountType: import(".prisma/client").$Enums.DiscountType;
        discountValue: Prisma.Decimal;
        minBookingAmount: Prisma.Decimal | null;
        maxDiscount: Prisma.Decimal | null;
        usageLimit: number | null;
        usedCount: number;
        startsAt: Date | null;
        expiresAt: Date | null;
        isActive: boolean;
    })[]>;
    getCouponById(id: number): Promise<{
        redemptions: {
            id: number;
            createdAt: Date;
            guestId: number | null;
            bookingId: number;
            amount: Prisma.Decimal;
            couponId: number;
        }[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        title: string | null;
        discountType: import(".prisma/client").$Enums.DiscountType;
        discountValue: Prisma.Decimal;
        minBookingAmount: Prisma.Decimal | null;
        maxDiscount: Prisma.Decimal | null;
        usageLimit: number | null;
        usedCount: number;
        startsAt: Date | null;
        expiresAt: Date | null;
        isActive: boolean;
    }>;
    createCoupon(data: {
        code: string;
        title?: string;
        description?: string;
        discountType: 'percentage' | 'fixed';
        discountValue: number;
        minBookingAmount?: number;
        maxDiscount?: number;
        usageLimit?: number;
        startsAt?: string;
        expiresAt?: string;
        isActive?: boolean;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        title: string | null;
        discountType: import(".prisma/client").$Enums.DiscountType;
        discountValue: Prisma.Decimal;
        minBookingAmount: Prisma.Decimal | null;
        maxDiscount: Prisma.Decimal | null;
        usageLimit: number | null;
        usedCount: number;
        startsAt: Date | null;
        expiresAt: Date | null;
        isActive: boolean;
    }>;
    updateCoupon(id: number, data: Partial<{
        code: string;
        title: string;
        description: string;
        discountType: 'percentage' | 'fixed';
        discountValue: number;
        minBookingAmount: number | null;
        maxDiscount: number | null;
        usageLimit: number | null;
        startsAt: string | null;
        expiresAt: string | null;
        isActive: boolean;
    }>): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        title: string | null;
        discountType: import(".prisma/client").$Enums.DiscountType;
        discountValue: Prisma.Decimal;
        minBookingAmount: Prisma.Decimal | null;
        maxDiscount: Prisma.Decimal | null;
        usageLimit: number | null;
        usedCount: number;
        startsAt: Date | null;
        expiresAt: Date | null;
        isActive: boolean;
    }>;
    deleteCoupon(id: number): Promise<{
        id: number;
    }>;
}
//# sourceMappingURL=couponService.d.ts.map