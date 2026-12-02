import { Prisma } from '@prisma/client';
export declare class ExtraServiceService {
    createExtraService(data: {
        name: string;
        description: string;
        price: number;
        categoryId: number;
        image?: string | null;
        discountPercentage?: number;
        discountAllowed?: boolean;
    }): Promise<{
        image: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        price: Prisma.Decimal;
        active: boolean;
        categoryId: number;
        discountPercentage: number;
        discountAllowed: boolean;
    }>;
    getExtraServices(): Promise<({
        category: {
            image: string | null;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            status: import(".prisma/client").$Enums.ServiceStatus;
            slug: string;
            icon: string | null;
        };
    } & {
        image: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        price: Prisma.Decimal;
        active: boolean;
        categoryId: number;
        discountPercentage: number;
        discountAllowed: boolean;
    })[]>;
    updateExtraService(id: number, data: Partial<{
        name: string;
        description: string;
        price: number;
        categoryId: number;
        active: boolean;
        discountPercentage: number;
        discountAllowed: boolean;
        image: string;
    }>): Promise<{
        image: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        price: Prisma.Decimal;
        active: boolean;
        categoryId: number;
        discountPercentage: number;
        discountAllowed: boolean;
    }>;
    deleteExtraService(id: number): Promise<{
        image: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        price: Prisma.Decimal;
        active: boolean;
        categoryId: number;
        discountPercentage: number;
        discountAllowed: boolean;
    }>;
    addExtraServiceToBooking(data: {
        bookingId: number;
        extraServiceId: number;
        quantity: number;
        paymentMethod?: string;
    }): Promise<{
        extraService: {
            category: {
                image: string | null;
                id: number;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                description: string | null;
                status: import(".prisma/client").$Enums.ServiceStatus;
                slug: string;
                icon: string | null;
            };
        } & {
            image: string | null;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            price: Prisma.Decimal;
            active: boolean;
            categoryId: number;
            discountPercentage: number;
            discountAllowed: boolean;
        };
    } & {
        id: number;
        createdAt: Date;
        basePrice: Prisma.Decimal;
        bookingId: number;
        discountAmount: Prisma.Decimal;
        serviceChargeAmount: Prisma.Decimal;
        quantity: number;
        extraServiceId: number;
        unitPrice: Prisma.Decimal;
        totalPrice: Prisma.Decimal;
    }>;
    removeExtraServiceFromBooking(id: number): Promise<[{
        id: number;
        createdAt: Date;
        basePrice: Prisma.Decimal;
        bookingId: number;
        discountAmount: Prisma.Decimal;
        serviceChargeAmount: Prisma.Decimal;
        quantity: number;
        extraServiceId: number;
        unitPrice: Prisma.Decimal;
        totalPrice: Prisma.Decimal;
    }, {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        earlyCheckInFee: Prisma.Decimal;
        lateCheckOutFee: Prisma.Decimal;
        status: import(".prisma/client").$Enums.BookingStatus;
        roomId: number;
        guestId: number;
        discountAmount: Prisma.Decimal;
        bookingNumber: string;
        checkIn: Date;
        checkOut: Date;
        idempotencyKey: string | null;
        upgradedFromRoomId: number | null;
        ratePlanId: number | null;
        cancellationPolicyId: number | null;
        holdToken: string | null;
        nights: number;
        adults: number;
        children: number;
        baseRoomTotal: Prisma.Decimal;
        extraPersonCharge: Prisma.Decimal;
        earlyCheckInRequested: boolean;
        lateCheckOutRequested: boolean;
        serviceChargeAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        totalAmount: Prisma.Decimal;
        pricingBreakdown: Prisma.JsonValue | null;
        couponCode: string | null;
        cancellationPenalty: Prisma.Decimal;
        cancelledAt: Date | null;
        cancellationReason: string | null;
        source: import(".prisma/client").$Enums.BookingSource;
        specialRequests: string | null;
    }]>;
    getBookingExtraServices(bookingId: number): Promise<({
        extraService: {
            image: string | null;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            price: Prisma.Decimal;
            active: boolean;
            categoryId: number;
            discountPercentage: number;
            discountAllowed: boolean;
        };
    } & {
        id: number;
        createdAt: Date;
        basePrice: Prisma.Decimal;
        bookingId: number;
        discountAmount: Prisma.Decimal;
        serviceChargeAmount: Prisma.Decimal;
        quantity: number;
        extraServiceId: number;
        unitPrice: Prisma.Decimal;
        totalPrice: Prisma.Decimal;
    })[]>;
}
//# sourceMappingURL=extraServiceService.d.ts.map