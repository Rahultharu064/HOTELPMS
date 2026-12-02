import { Prisma } from '@prisma/client';
export declare class CheckInOutService {
    /**
     * Complete Check-in Logic
     * Includes: Identity updates, Room status transition, Audit logging, Room swap support
     */
    checkIn(bookingId: number, guestData?: any, performedBy?: string, newRoomId?: number, options?: {
        earlyCheckIn?: boolean;
        earlyCheckInFee?: number;
    }): Promise<{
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
    }>;
    /**
     * Complete Check-out Logic
     * Includes: Folio balance verification, pending service orders, room cleaning transition
     */
    checkOut(bookingId: number, performedBy?: string, force?: boolean, paymentMethod?: string, options?: {
        lateCheckOut?: boolean;
        lateCheckOutFee?: number;
    }): Promise<{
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
    }>;
    getFolio(bookingId: number): Promise<{
        bookingNumber: string;
        guestName: string;
        roomNumber: string;
        roomType: string;
        checkIn: Date;
        checkOut: Date;
        stayCharges: number;
        extraServices: ({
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
        })[];
        extraServicesTotal: number;
        posServiceOrders: ({
            items: ({
                service: {
                    image: string | null;
                    id: number;
                    createdAt: Date;
                    updatedAt: Date;
                    name: string;
                    description: string | null;
                    status: import(".prisma/client").$Enums.ServiceStatus;
                    slug: string;
                    price: Prisma.Decimal;
                    categoryId: number;
                };
            } & {
                id: number;
                price: Prisma.Decimal;
                notes: string | null;
                orderId: number;
                serviceId: number;
                quantity: number;
            })[];
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.ServiceOrderStatus;
            roomId: number | null;
            guestId: number | null;
            bookingId: number | null;
            priority: import(".prisma/client").$Enums.ServicePriority;
            totalAmount: Prisma.Decimal;
            notes: string | null;
            orderNumber: string;
            requestedBy: string | null;
            assignedTo: string | null;
        })[];
        posServiceCharges: number;
        totalCharges: number;
        totalPayments: number;
        balance: number;
        isSettled: boolean;
        paymentHistory: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: number | null;
            provider: string | null;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            createdBy: string | null;
            idempotencyKey: string | null;
            serviceOrderId: number | null;
            refundedAmount: Prisma.Decimal;
            currency: string;
            kind: import(".prisma/client").$Enums.PaymentKind;
            transactionId: string | null;
            reference: string | null;
            paidAt: Date | null;
            verifiedAt: Date | null;
            failureReason: string | null;
            retryCount: number;
            notes: string | null;
            paymentData: Prisma.JsonValue | null;
        }[];
    }>;
    /**
     * No-Show Logic
     * Releases the room back into inventory
     */
    markNoShow(bookingId: number, performedBy?: string): Promise<{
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
    }>;
    /**
     * Identity Verification Logic
     * Compares provided details with the database record to ensure the guest is 'Real'
     */
    verifyGuestIdentity(bookingId: number, verificationData: any): Promise<{
        matched: boolean;
        message: string;
    }>;
}
//# sourceMappingURL=checkInOutService.d.ts.map