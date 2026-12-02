import { Prisma, DepositStatus, PaymentMethod } from '@prisma/client';
export interface CreateDepositInput {
    bookingId?: number;
    guestId?: number;
    amount: number;
    method?: PaymentMethod;
    notes?: string;
    receivedBy?: string;
    createdBy?: string;
}
export declare class DepositService {
    private reference;
    /**
     * Records an advance payment. Money actually received is mirrored into a
     * completed `Payment` (kind = deposit) so it flows through the money model
     * and ledger, while the `Deposit` row tracks the advance lifecycle.
     */
    createDeposit(input: CreateDepositInput): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DepositStatus;
        guestId: number | null;
        bookingId: number | null;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        currency: string;
        reference: string;
        notes: string | null;
        receivedBy: string | null;
        receivedAt: Date;
        appliedAt: Date | null;
    }>;
    applyDeposit(id: number, bookingId?: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DepositStatus;
        guestId: number | null;
        bookingId: number | null;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        currency: string;
        reference: string;
        notes: string | null;
        receivedBy: string | null;
        receivedAt: Date;
        appliedAt: Date | null;
    }>;
    refundDeposit(id: number, options: {
        reason: string;
        processedBy?: string;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DepositStatus;
        guestId: number | null;
        bookingId: number | null;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        currency: string;
        reference: string;
        notes: string | null;
        receivedBy: string | null;
        receivedAt: Date;
        appliedAt: Date | null;
    }>;
    forfeitDeposit(id: number, notes?: string): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DepositStatus;
        guestId: number | null;
        bookingId: number | null;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        currency: string;
        reference: string;
        notes: string | null;
        receivedBy: string | null;
        receivedAt: Date;
        appliedAt: Date | null;
    }>;
    listDeposits(filters: {
        page?: number;
        limit?: number;
        status?: DepositStatus;
        bookingId?: number;
    }): Promise<{
        deposits: ({
            booking: {
                bookingNumber: string;
            } | null;
            guest: {
                firstName: string;
                lastName: string;
            } | null;
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.DepositStatus;
            guestId: number | null;
            bookingId: number | null;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            currency: string;
            reference: string;
            notes: string | null;
            receivedBy: string | null;
            receivedAt: Date;
            appliedAt: Date | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getDepositSummary(): Promise<Record<string, {
        count: number;
        total: number;
    }>>;
    private findOrThrow;
}
export declare const depositService: DepositService;
//# sourceMappingURL=depositService.d.ts.map