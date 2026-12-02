import { Prisma } from '@prisma/client';
export declare class DailyCloseService {
    /** Computes the day's expected totals without persisting anything. */
    previewDailyClose(date: Date): Promise<{
        businessDate: string;
        openingBalance: number;
        totalCash: number;
        totalDigital: number;
        totalRefunds: number;
        totalExpenses: number;
        expectedClosing: number;
    }>;
    closeDay(input: {
        businessDate: Date;
        countedClosing?: number;
        closedBy?: string;
        notes?: string;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DailyCloseStatus;
        currency: string;
        notes: string | null;
        closedBy: string | null;
        difference: Prisma.Decimal | null;
        businessDate: Date;
        openingBalance: Prisma.Decimal;
        totalCash: Prisma.Decimal;
        totalDigital: Prisma.Decimal;
        totalExpenses: Prisma.Decimal;
        totalRefunds: Prisma.Decimal;
        expectedClosing: Prisma.Decimal;
        countedClosing: Prisma.Decimal | null;
    }>;
    listDailyCloses(filters: {
        page?: number;
        limit?: number;
    }): Promise<{
        closes: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.DailyCloseStatus;
            currency: string;
            notes: string | null;
            closedBy: string | null;
            difference: Prisma.Decimal | null;
            businessDate: Date;
            openingBalance: Prisma.Decimal;
            totalCash: Prisma.Decimal;
            totalDigital: Prisma.Decimal;
            totalExpenses: Prisma.Decimal;
            totalRefunds: Prisma.Decimal;
            expectedClosing: Prisma.Decimal;
            countedClosing: Prisma.Decimal | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getDailyClose(date: Date): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.DailyCloseStatus;
        currency: string;
        notes: string | null;
        closedBy: string | null;
        difference: Prisma.Decimal | null;
        businessDate: Date;
        openingBalance: Prisma.Decimal;
        totalCash: Prisma.Decimal;
        totalDigital: Prisma.Decimal;
        totalExpenses: Prisma.Decimal;
        totalRefunds: Prisma.Decimal;
        expectedClosing: Prisma.Decimal;
        countedClosing: Prisma.Decimal | null;
    }>;
}
export declare const dailyCloseService: DailyCloseService;
//# sourceMappingURL=dailyCloseService.d.ts.map