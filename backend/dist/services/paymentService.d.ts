import { Prisma } from '@prisma/client';
export declare class PaymentService {
    /**
     * Starts a payment. Records a unique transaction reference and an initiation
     * record (`payment_transactions`) so every attempt is auditable. Passing an
     * `idempotencyKey` makes the call safe to repeat without double-charging.
     */
    initiatePayment(data: {
        bookingId?: number;
        serviceOrderId?: number;
        amount: number;
        method: string;
        returnUrl?: string;
        idempotencyKey?: string;
        createdBy?: string;
        currency?: string;
    }): Promise<{
        payment: {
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
        };
        method: string;
        message: string;
        paymentPayload?: undefined;
    } | {
        payment: {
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
        };
        method: string;
        paymentPayload: {
            url: string;
            amount: number;
            tax_amount: number;
            total_amount: number;
            transaction_uuid: string;
            product_code: string;
            product_service_charge: number;
            product_delivery_charge: number;
            success_url: string;
            failure_url: string;
            signed_field_names: string;
            signature: string;
            pidx?: undefined;
        };
        message?: undefined;
    } | {
        payment: {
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
        };
        method: string;
        paymentPayload: {
            url: any;
            pidx: any;
            amount?: undefined;
            tax_amount?: undefined;
            total_amount?: undefined;
            transaction_uuid?: undefined;
            product_code?: undefined;
            product_service_charge?: undefined;
            product_delivery_charge?: undefined;
            success_url?: undefined;
            failure_url?: undefined;
            signed_field_names?: undefined;
            signature?: undefined;
        };
        message?: undefined;
    }>;
    verifyEsewa(encodedData: string): Promise<{
        success: boolean;
        message: string;
    }>;
    verifyKhalti(data: {
        pidx: string;
        transaction_id?: string;
        purchase_order_id?: string;
    }): Promise<{
        success: boolean;
        data: any;
    }>;
    /**
     * Server-side completion of a payment. Idempotent and also closes the
     * matching transaction record and confirms the linked booking/order.
     */
    private markPaymentCompleted;
    /** Marks a payment as failed and records the reason. */
    markPaymentFailed(paymentId: number, reason: string): Promise<{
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
    }>;
    /** Retries a failed payment, opening a fresh audited attempt. */
    retryPayment(paymentId: number): Promise<{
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
    }>;
    /** Transaction audit history for a payment (all attempts). */
    listPaymentTransactions(filters: {
        page?: number;
        limit?: number;
        paymentId?: number;
        bookingId?: number;
        status?: string;
    }): Promise<{
        transactions: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.TransactionStatus;
            bookingId: number | null;
            provider: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            errorMessage: string | null;
            idempotencyKey: string | null;
            serviceOrderId: number | null;
            currency: string;
            reference: string;
            paymentId: number | null;
            attempt: number;
            requestPayload: Prisma.JsonValue | null;
            responsePayload: Prisma.JsonValue | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    /** Payment reconciliation against transaction records. */
    reconcilePayments(range?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        range: {
            startDate: string;
            endDate: string;
        };
        summary: {
            totalPayments: number;
            matched: number;
            unmatched: number;
            orphanTransactions: number;
            inconsistent: number;
        };
        matched: any[];
        unmatchedPayments: any[];
        orphanTransactions: {
            transactionId: number;
            reference: string;
            provider: string;
            amount: number;
            status: import(".prisma/client").$Enums.TransactionStatus;
        }[];
        inconsistent: any[];
    }>;
    /** Refund a payment; records a tracked refund and notifies the guest. */
    refundPayment(paymentId: number, reason: string, amount?: number, processedBy?: string): Promise<{
        payment: {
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
        } | null;
        refund: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.RefundStatus;
            bookingId: number | null;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            currency: string;
            reference: string;
            notes: string | null;
            reason: string | null;
            processedBy: string | null;
            processedAt: Date | null;
            paymentId: number;
        };
        refundAmount: number;
    }>;
    getAllPayments(filters: {
        page?: number;
        limit?: number;
        bookingId?: number;
        serviceOrderId?: number;
        status?: string;
        method?: string;
        startDate?: Date;
        endDate?: Date;
        type?: 'booking' | 'service';
    }): Promise<{
        payments: ({
            booking: {
                guest: {
                    id: number;
                    email: string;
                    phone: string | null;
                    password: string | null;
                    firstName: string;
                    lastName: string;
                    address: string | null;
                    city: string | null;
                    country: string | null;
                    postalCode: string | null;
                    idType: import(".prisma/client").$Enums.IdType | null;
                    idNumber: string | null;
                    idProofImage: string | null;
                    profileImage: string | null;
                    googleId: string | null;
                    otp: string | null;
                    otpExpires: Date | null;
                    resetToken: string | null;
                    resetTokenExpires: Date | null;
                    isVerified: boolean;
                    totalBookings: number;
                    totalSpent: Prisma.Decimal;
                    createdAt: Date;
                    updatedAt: Date;
                    dateOfBirth: Date | null;
                    anniversaryDate: Date | null;
                    vipLevel: import(".prisma/client").$Enums.VipLevel;
                    isCorporate: boolean;
                    corporateId: number | null;
                    preferencesNote: string | null;
                    internalNotes: string | null;
                    marketingOptIn: boolean;
                    whatsappOptIn: boolean;
                    consentSource: string | null;
                    consentUpdatedAt: Date | null;
                };
                bookingNumber: string;
            } | null;
            serviceOrder: {
                orderNumber: string;
                requestedBy: string | null;
            } | null;
        } & {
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
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
}
//# sourceMappingURL=paymentService.d.ts.map