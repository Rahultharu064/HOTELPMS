import { Prisma, ExpenseCategory, PaymentMethod } from '@prisma/client';
export interface ExpenseInput {
    category?: ExpenseCategory;
    vendor?: string;
    description?: string;
    amount: number;
    method?: PaymentMethod;
    reference?: string;
    receiptUrl?: string;
    incurredAt?: Date;
    createdBy?: string;
}
export declare class ExpenseService {
    createExpense(input: ExpenseInput): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        category: import(".prisma/client").$Enums.ExpenseCategory;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        createdBy: string | null;
        currency: string;
        reference: string | null;
        vendor: string | null;
        receiptUrl: string | null;
        incurredAt: Date;
    }>;
    listExpenses(filters: {
        page?: number;
        limit?: number;
        category?: ExpenseCategory;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        expenses: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            createdBy: string | null;
            currency: string;
            reference: string | null;
            vendor: string | null;
            receiptUrl: string | null;
            incurredAt: Date;
        }[];
        totalAmount: number;
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getExpenseById(id: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        category: import(".prisma/client").$Enums.ExpenseCategory;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        createdBy: string | null;
        currency: string;
        reference: string | null;
        vendor: string | null;
        receiptUrl: string | null;
        incurredAt: Date;
    }>;
    updateExpense(id: number, input: Partial<ExpenseInput>): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        category: import(".prisma/client").$Enums.ExpenseCategory;
        method: import(".prisma/client").$Enums.PaymentMethod;
        amount: Prisma.Decimal;
        createdBy: string | null;
        currency: string;
        reference: string | null;
        vendor: string | null;
        receiptUrl: string | null;
        incurredAt: Date;
    }>;
    deleteExpense(id: number): Promise<void>;
    getExpenseSummary(range?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        byCategory: {
            category: import(".prisma/client").$Enums.ExpenseCategory;
            count: number;
            total: number;
        }[];
        total: number;
    }>;
}
export declare const expenseService: ExpenseService;
//# sourceMappingURL=expenseService.d.ts.map