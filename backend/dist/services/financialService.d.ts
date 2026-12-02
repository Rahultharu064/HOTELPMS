import { BookingStatus } from '@prisma/client';
export interface MoneyModel {
    bookingId: number;
    bookingNumber: string;
    status: BookingStatus;
    /** Accommodation charge (booking total, net of discounts). */
    reservationAmount: number;
    /** Sum of linked service orders (excluding cancelled ones). */
    serviceAmount: number;
    /** Reservation + services — what the guest is expected to pay. */
    totalCharges: number;
    /** Everything actually collected (completed payments), before refunds. */
    grossCollected: number;
    /** Refunds already paid back to the guest. */
    refunded: number;
    /** Net money in hand = grossCollected - refunded. */
    amountPaid: number;
    /** totalCharges - amountPaid, never negative. */
    outstandingBalance: number;
    /** Revenue actually earned so far (delivered stays/services). */
    recognizedRevenue: number;
    /** amountPaid - recognizedRevenue — what could still be returned. */
    refundableAmount: number;
}
export interface FinancialSummary {
    range: {
        startDate: string;
        endDate: string;
    };
    reservationAmount: number;
    serviceAmount: number;
    totalCharges: number;
    grossCollected: number;
    refunds: number;
    amountPaid: number;
    outstandingBalance: number;
    refundableAmount: number;
    recognizedRevenue: number;
    deferredRevenue: number;
    depositsHeld: number;
    expenses: number;
    netOperating: number;
    counts: {
        bookings: number;
        activeBookings: number;
        payments: number;
        refunds: number;
        invoices: number;
        deposits: number;
    };
}
export interface LedgerEntry {
    date: string;
    reference: string;
    description: string;
    debitAccount: string;
    creditAccount: string;
    amount: number;
    source: 'payment' | 'refund' | 'expense' | 'revenue';
}
interface Range {
    startDate?: Date;
    endDate?: Date;
}
export declare class FinancialService {
    /**
     * Computes the five-value money model for a single booking.
     * Separation is explicit so a booking's total value is never treated
     * as collected (or recognized) revenue automatically.
     */
    getMoneyModel(bookingId: number): Promise<MoneyModel>;
    private buildMoneyModel;
    /** Revenue is earned as the stay is delivered, never before check-in. */
    private recognizedRevenueFor;
    /** Aggregated KPIs for the financials dashboard. */
    getFinancialSummary(range?: Range): Promise<FinancialSummary>;
    /**
     * Computed double-entry ledger. Every business event yields a balanced
     * debit/credit pair, derived on demand from payments, refunds, expenses
     * and revenue recognition (no stored journal table).
     */
    getLedger(range?: Range): Promise<LedgerEntry[]>;
    /** Trial balance — debits and credits aggregated per account. */
    getTrialBalance(range?: Range): Promise<{
        rows: {
            account: string;
            debit: number;
            credit: number;
        }[];
        totalDebit: number;
        totalCredit: number;
        balanced: boolean;
    }>;
    /** Payment reconciliation — matches payments against their transactions. */
    reconcilePayments(range?: Range): Promise<{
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
    /** CSV export for accountants. */
    exportReport(type: 'payments' | 'refunds' | 'expenses' | 'invoices' | 'ledger', range?: Range): Promise<string>;
}
export declare const financialService: FinancialService;
export {};
//# sourceMappingURL=financialService.d.ts.map