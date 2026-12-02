import { Prisma, CashDrawerStatus } from '@prisma/client';
export declare class CashDrawerService {
    openSession(input: {
        openedBy: string;
        openingFloat?: number;
        notes?: string;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.CashDrawerStatus;
        currency: string;
        notes: string | null;
        openedBy: string;
        closedBy: string | null;
        openingFloat: Prisma.Decimal;
        expectedCash: Prisma.Decimal;
        countedCash: Prisma.Decimal | null;
        difference: Prisma.Decimal | null;
        openedAt: Date;
        closedAt: Date | null;
    }>;
    getCurrentSession(): Promise<{
        movements: {
            cashIn: number;
            refundsOut: number;
            expensesOut: number;
            cashOut: number;
        };
        expectedCash: number;
        difference: number;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.CashDrawerStatus;
        currency: string;
        notes: string | null;
        openedBy: string;
        closedBy: string | null;
        openingFloat: Prisma.Decimal;
        countedCash: Prisma.Decimal | null;
        openedAt: Date;
        closedAt: Date | null;
    } | null>;
    /** Cash taken in / paid out since a given moment, used for reconciliation. */
    getMovements(since: Date): Promise<{
        cashIn: number;
        refundsOut: number;
        expensesOut: number;
        cashOut: number;
    }>;
    closeSession(id: number, input: {
        countedCash: number;
        closedBy: string;
        notes?: string;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.CashDrawerStatus;
        currency: string;
        notes: string | null;
        openedBy: string;
        closedBy: string | null;
        openingFloat: Prisma.Decimal;
        expectedCash: Prisma.Decimal;
        countedCash: Prisma.Decimal | null;
        difference: Prisma.Decimal | null;
        openedAt: Date;
        closedAt: Date | null;
    }>;
    listSessions(filters: {
        page?: number;
        limit?: number;
        status?: CashDrawerStatus;
    }): Promise<{
        sessions: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.CashDrawerStatus;
            currency: string;
            notes: string | null;
            openedBy: string;
            closedBy: string | null;
            openingFloat: Prisma.Decimal;
            expectedCash: Prisma.Decimal;
            countedCash: Prisma.Decimal | null;
            difference: Prisma.Decimal | null;
            openedAt: Date;
            closedAt: Date | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
}
export declare const cashDrawerService: CashDrawerService;
//# sourceMappingURL=cashDrawerService.d.ts.map