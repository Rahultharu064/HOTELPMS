"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financialService = exports.FinancialService = void 0;
const database_1 = require("../config/database");
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const resolveRange = (range) => {
    const endDate = range.endDate ?? new Date();
    const startDate = range.startDate ??
        new Date(new Date(endDate).setHours(0, 0, 0, 0));
    return { startDate, endDate };
};
const cashAccountFor = (method) => method === 'cash' ? 'Cash' : 'Bank';
class FinancialService {
    /**
     * Computes the five-value money model for a single booking.
     * Separation is explicit so a booking's total value is never treated
     * as collected (or recognized) revenue automatically.
     */
    async getMoneyModel(bookingId) {
        const booking = await database_1.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                payments: true,
                serviceOrders: { where: { status: { not: 'cancelled' } } },
                refunds: { where: { status: 'completed' } },
            },
        });
        if (!booking) {
            throw new Error('Booking not found');
        }
        const serviceOrderIds = booking.serviceOrders.map((o) => o.id);
        // Payments against the booking itself or any of its service orders.
        const payments = await database_1.prisma.payment.findMany({
            where: {
                OR: [
                    { bookingId: booking.id },
                    serviceOrderIds.length ? { serviceOrderId: { in: serviceOrderIds } } : { id: -1 },
                ],
            },
        });
        const refunds = await database_1.prisma.refund.findMany({
            where: {
                status: 'completed',
                OR: [
                    { bookingId: booking.id },
                    paymentRefundFilter(serviceOrderIds),
                ],
            },
        });
        return this.buildMoneyModel(booking, payments, refunds);
    }
    buildMoneyModel(booking, payments, refunds) {
        const reservationAmount = num(booking.totalAmount);
        const serviceAmount = (booking.serviceOrders ?? []).reduce((acc, o) => acc + num(o.totalAmount), 0);
        const totalCharges = round2(reservationAmount + serviceAmount);
        const grossCollected = round2(payments
            .filter((p) => p.status === 'completed')
            .reduce((acc, p) => acc + num(p.amount), 0));
        const refunded = round2(refunds.reduce((acc, r) => acc + num(r.amount), 0));
        const amountPaid = round2(grossCollected - refunded);
        const outstandingBalance = round2(Math.max(0, totalCharges - amountPaid));
        const recognizedRevenue = round2(this.recognizedRevenueFor(booking, reservationAmount, serviceAmount));
        const refundableAmount = round2(Math.max(0, amountPaid - recognizedRevenue));
        return {
            bookingId: booking.id,
            bookingNumber: booking.bookingNumber,
            status: booking.status,
            reservationAmount: round2(reservationAmount),
            serviceAmount: round2(serviceAmount),
            totalCharges,
            grossCollected,
            refunded,
            amountPaid,
            outstandingBalance,
            recognizedRevenue,
            refundableAmount,
        };
    }
    /** Revenue is earned as the stay is delivered, never before check-in. */
    recognizedRevenueFor(booking, reservationAmount, serviceAmount) {
        switch (booking.status) {
            case 'checked_out':
                return reservationAmount + serviceAmount;
            case 'checked_in': {
                const checkIn = new Date(booking.checkIn).getTime();
                const checkOut = new Date(booking.checkOut).getTime();
                const totalNights = Math.max(1, Math.ceil((checkOut - checkIn) / MS_PER_DAY));
                const elapsed = Math.min(totalNights, Math.max(0, Math.ceil((Date.now() - checkIn) / MS_PER_DAY)));
                return (reservationAmount * elapsed) / totalNights + serviceAmount;
            }
            default:
                return 0;
        }
    }
    /** Aggregated KPIs for the financials dashboard. */
    async getFinancialSummary(range = {}) {
        const { startDate, endDate } = resolveRange(range);
        const [completedPayments, completedRefunds, expensesAgg, depositsHeldAgg, activeBookings, allBookingsAgg, invoicesCount, depositsCount,] = await Promise.all([
            database_1.prisma.payment.findMany({
                where: {
                    status: 'completed',
                    OR: [{ paidAt: { gte: startDate, lte: endDate } }, { paidAt: null, createdAt: { gte: startDate, lte: endDate } }],
                },
            }),
            database_1.prisma.refund.findMany({
                where: { status: 'completed', createdAt: { gte: startDate, lte: endDate } },
            }),
            database_1.prisma.expense.aggregate({
                where: { incurredAt: { gte: startDate, lte: endDate } },
                _sum: { amount: true },
            }),
            database_1.prisma.deposit.aggregate({ where: { status: 'held' }, _sum: { amount: true } }),
            database_1.prisma.booking.findMany({
                where: { status: { in: ['pending', 'confirmed', 'checked_in'] } },
                select: {
                    id: true,
                    totalAmount: true,
                    status: true,
                    checkIn: true,
                    checkOut: true,
                    payments: { select: { amount: true, status: true } },
                    refunds: { select: { amount: true, status: true } },
                    serviceOrders: { where: { status: { not: 'cancelled' } }, select: { totalAmount: true } },
                },
            }),
            database_1.prisma.booking.aggregate({
                where: { status: { not: 'cancelled' } },
                _sum: { totalAmount: true },
                _count: true,
            }),
            database_1.prisma.invoice.count(),
            database_1.prisma.deposit.count({ where: { status: 'held' } }),
        ]);
        const grossCollected = round2(completedPayments.reduce((a, p) => a + num(p.amount), 0));
        const refunds = round2(completedRefunds.reduce((a, r) => a + num(r.amount), 0));
        const amountPaid = round2(grossCollected - refunds);
        let outstandingBalance = 0;
        let refundableAmount = 0;
        let recognizedRevenue = 0;
        let deferredRevenue = 0;
        for (const booking of activeBookings) {
            const model = this.buildMoneyModel({ ...booking, bookingNumber: '' }, booking.payments, booking.refunds);
            outstandingBalance += model.outstandingBalance;
            refundableAmount += model.refundableAmount;
            recognizedRevenue += model.recognizedRevenue;
            deferredRevenue += model.amountPaid - model.recognizedRevenue;
        }
        const expenses = round2(num(expensesAgg._sum?.amount));
        return {
            range: { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
            reservationAmount: round2(num(allBookingsAgg._sum?.totalAmount)),
            serviceAmount: 0,
            totalCharges: round2(num(allBookingsAgg._sum?.totalAmount)),
            grossCollected,
            refunds,
            amountPaid,
            outstandingBalance: round2(outstandingBalance),
            refundableAmount: round2(Math.max(0, refundableAmount)),
            recognizedRevenue: round2(recognizedRevenue),
            deferredRevenue: round2(deferredRevenue),
            depositsHeld: round2(num(depositsHeldAgg._sum?.amount)),
            expenses,
            netOperating: round2(amountPaid - expenses),
            counts: {
                bookings: allBookingsAgg._count,
                activeBookings: activeBookings.length,
                payments: completedPayments.length,
                refunds: completedRefunds.length,
                invoices: invoicesCount,
                deposits: depositsCount,
            },
        };
    }
    /**
     * Computed double-entry ledger. Every business event yields a balanced
     * debit/credit pair, derived on demand from payments, refunds, expenses
     * and revenue recognition (no stored journal table).
     */
    async getLedger(range = {}) {
        const { startDate, endDate } = resolveRange(range);
        const [payments, refunds, expenses, checkedOutBookings] = await Promise.all([
            database_1.prisma.payment.findMany({
                where: {
                    status: 'completed',
                    OR: [{ paidAt: { gte: startDate, lte: endDate } }, { paidAt: null, createdAt: { gte: startDate, lte: endDate } }],
                },
                include: { booking: { select: { bookingNumber: true } }, serviceOrder: { select: { orderNumber: true } } },
            }),
            database_1.prisma.refund.findMany({
                where: { status: 'completed', createdAt: { gte: startDate, lte: endDate } },
                include: { payment: { select: { method: true } } },
            }),
            database_1.prisma.expense.findMany({
                where: { incurredAt: { gte: startDate, lte: endDate } },
            }),
            database_1.prisma.booking.findMany({
                where: { status: 'checked_out', checkOut: { gte: startDate, lte: endDate } },
                select: { bookingNumber: true, totalAmount: true, checkOut: true },
            }),
        ]);
        const entries = [];
        for (const p of payments) {
            entries.push({
                date: (p.paidAt ?? p.createdAt).toISOString(),
                reference: p.reference ?? p.transactionId ?? `PAY-${p.id}`,
                description: p.booking?.bookingNumber
                    ? `Payment for ${p.booking.bookingNumber}`
                    : p.serviceOrder
                        ? `Payment for ${p.serviceOrder.orderNumber}`
                        : 'Payment received',
                debitAccount: cashAccountFor(p.method),
                creditAccount: p.kind === 'deposit' ? 'Deposits Held' : 'Guest Ledger',
                amount: num(p.amount),
                source: 'payment',
            });
        }
        for (const r of refunds) {
            entries.push({
                date: (r.processedAt ?? r.createdAt).toISOString(),
                reference: r.reference,
                description: r.reason ? `Refund — ${r.reason}` : 'Guest refund',
                debitAccount: 'Guest Ledger',
                creditAccount: cashAccountFor(r.payment?.method ?? r.method),
                amount: num(r.amount),
                source: 'refund',
            });
        }
        for (const e of expenses) {
            entries.push({
                date: e.incurredAt.toISOString(),
                reference: e.reference ?? `EXP-${e.id}`,
                description: e.description ?? `Expense — ${e.category}`,
                debitAccount: 'Operating Expenses',
                creditAccount: cashAccountFor(e.method),
                amount: num(e.amount),
                source: 'expense',
            });
        }
        for (const b of checkedOutBookings) {
            entries.push({
                date: b.checkOut.toISOString(),
                reference: b.bookingNumber,
                description: `Room revenue recognized — ${b.bookingNumber}`,
                debitAccount: 'Guest Ledger',
                creditAccount: 'Room Revenue',
                amount: num(b.totalAmount),
                source: 'revenue',
            });
        }
        return entries.sort((a, b) => a.date.localeCompare(b.date));
    }
    /** Trial balance — debits and credits aggregated per account. */
    async getTrialBalance(range = {}) {
        const entries = await this.getLedger(range);
        const accounts = new Map();
        const bump = (account, side, amount) => {
            const row = accounts.get(account) ?? { account, debit: 0, credit: 0 };
            row[side] = round2(row[side] + amount);
            accounts.set(account, row);
        };
        for (const entry of entries) {
            bump(entry.debitAccount, 'debit', entry.amount);
            bump(entry.creditAccount, 'credit', entry.amount);
        }
        const rows = Array.from(accounts.values());
        const totalDebit = round2(rows.reduce((a, r) => a + r.debit, 0));
        const totalCredit = round2(rows.reduce((a, r) => a + r.credit, 0));
        return { rows, totalDebit, totalCredit, balanced: totalDebit === totalCredit };
    }
    /** Payment reconciliation — matches payments against their transactions. */
    async reconcilePayments(range = {}) {
        const { startDate, endDate } = resolveRange(range);
        const [payments, transactions] = await Promise.all([
            database_1.prisma.payment.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                include: { booking: { select: { bookingNumber: true } } },
            }),
            database_1.prisma.paymentTransaction.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
            }),
        ]);
        const txnByReference = new Map(transactions.map((t) => [t.reference, t]));
        const matched = [];
        const unmatchedPayments = [];
        for (const p of payments) {
            const key = p.reference ?? p.transactionId ?? '';
            const txn = key ? txnByReference.get(key) : undefined;
            if (txn) {
                matched.push({
                    paymentId: p.id,
                    reference: key,
                    bookingNumber: p.booking?.bookingNumber ?? null,
                    amount: num(p.amount),
                    paymentStatus: p.status,
                    transactionStatus: txn.status,
                    method: p.method,
                    consistent: p.status === 'completed' ? txn.status === 'success' : true,
                });
            }
            else {
                unmatchedPayments.push({
                    paymentId: p.id,
                    reference: key || null,
                    bookingNumber: p.booking?.bookingNumber ?? null,
                    amount: num(p.amount),
                    status: p.status,
                    method: p.method,
                    issue: key ? 'No matching payment initiation record' : 'Missing transaction reference',
                });
            }
        }
        const matchedRefs = new Set(matched.map((m) => m.reference));
        const orphanTransactions = transactions
            .filter((t) => !matchedRefs.has(t.reference))
            .map((t) => ({
            transactionId: t.id,
            reference: t.reference,
            provider: t.provider,
            amount: num(t.amount),
            status: t.status,
        }));
        const inconsistent = matched.filter((m) => !m.consistent);
        return {
            range: { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
            summary: {
                totalPayments: payments.length,
                matched: matched.length,
                unmatched: unmatchedPayments.length,
                orphanTransactions: orphanTransactions.length,
                inconsistent: inconsistent.length,
            },
            matched,
            unmatchedPayments,
            orphanTransactions,
            inconsistent,
        };
    }
    /** CSV export for accountants. */
    async exportReport(type, range = {}) {
        const { startDate, endDate } = resolveRange(range);
        if (type === 'ledger') {
            const entries = await this.getLedger(range);
            return toCsv(['Date', 'Reference', 'Description', 'Debit Account', 'Credit Account', 'Amount', 'Source'], entries.map((e) => [
                e.date,
                e.reference,
                e.description,
                e.debitAccount,
                e.creditAccount,
                e.amount,
                e.source,
            ]));
        }
        if (type === 'payments') {
            const payments = await database_1.prisma.payment.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                include: { booking: { select: { bookingNumber: true } } },
                orderBy: { createdAt: 'asc' },
            });
            return toCsv(['Date', 'Reference', 'Booking', 'Method', 'Kind', 'Status', 'Amount', 'Refunded', 'Currency'], payments.map((p) => [
                (p.paidAt ?? p.createdAt).toISOString(),
                p.reference ?? p.transactionId ?? '',
                p.booking?.bookingNumber ?? '',
                p.method,
                p.kind,
                p.status,
                num(p.amount),
                num(p.refundedAmount),
                p.currency,
            ]));
        }
        if (type === 'refunds') {
            const refunds = await database_1.prisma.refund.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                orderBy: { createdAt: 'asc' },
            });
            return toCsv(['Date', 'Reference', 'Payment', 'Amount', 'Method', 'Status', 'Reason'], refunds.map((r) => [
                (r.processedAt ?? r.createdAt).toISOString(),
                r.reference,
                r.paymentId,
                num(r.amount),
                r.method,
                r.status,
                r.reason ?? '',
            ]));
        }
        if (type === 'expenses') {
            const expenses = await database_1.prisma.expense.findMany({
                where: { incurredAt: { gte: startDate, lte: endDate } },
                orderBy: { incurredAt: 'asc' },
            });
            return toCsv(['Date', 'Category', 'Vendor', 'Description', 'Amount', 'Method', 'Reference'], expenses.map((e) => [
                e.incurredAt.toISOString(),
                e.category,
                e.vendor ?? '',
                e.description ?? '',
                num(e.amount),
                e.method,
                e.reference ?? '',
            ]));
        }
        const invoices = await database_1.prisma.invoice.findMany({
            where: { createdAt: { gte: startDate, lte: endDate } },
            orderBy: { createdAt: 'asc' },
        });
        return toCsv(['Date', 'Invoice', 'Subtotal', 'Discount', 'Tax', 'Total', 'Paid', 'Balance', 'Status'], invoices.map((i) => [
            i.issuedAt.toISOString(),
            i.invoiceNumber,
            num(i.subtotal),
            num(i.discountAmount),
            num(i.taxAmount),
            num(i.total),
            num(i.amountPaid),
            num(i.balance),
            i.status,
        ]));
    }
}
exports.FinancialService = FinancialService;
function paymentRefundFilter(serviceOrderIds) {
    return serviceOrderIds.length
        ? { payment: { serviceOrderId: { in: serviceOrderIds } } }
        : { id: -1 };
}
function toCsv(headers, rows) {
    const escape = (value) => {
        const str = String(value ?? '');
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}
exports.financialService = new FinancialService();
//# sourceMappingURL=financialService.js.map