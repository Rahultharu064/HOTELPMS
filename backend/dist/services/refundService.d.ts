import { Prisma, RefundStatus, PaymentMethod } from '@prisma/client';
export interface CreateRefundInput {
    paymentId: number;
    amount?: number;
    reason: string;
    method?: PaymentMethod;
    processedBy?: string;
}
export declare class RefundService {
    private reference;
    /**
     * Records a refund against a completed payment. Tracks the refund in the
     * `refunds` table (audit) and keeps the payment's refundedAmount in sync.
     */
    createRefund(input: CreateRefundInput): Promise<{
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
        fullyRefunded: boolean;
    }>;
    listRefunds(filters: {
        page?: number;
        limit?: number;
        status?: RefundStatus;
        bookingId?: number;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        refunds: ({
            booking: {
                bookingNumber: string;
            } | null;
            payment: {
                method: import(".prisma/client").$Enums.PaymentMethod;
                reference: string | null;
            };
        } & {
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
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getRefundSummary(range?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        count: number;
        total: number;
    }>;
}
export declare const refundService: RefundService;
//# sourceMappingURL=refundService.d.ts.map