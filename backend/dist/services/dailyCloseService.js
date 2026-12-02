"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dailyCloseService = exports.DailyCloseService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const dayBounds = (date) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
};
const normalizeDate = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};
class DailyCloseService {
    /** Computes the day's expected totals without persisting anything. */
    async previewDailyClose(date) {
        const { start, end } = dayBounds(date);
        const [cashPayments, digitalPayments, refunds, expenses, previous] = await Promise.all([
            database_1.prisma.payment.findMany({
                where: { method: 'cash', status: 'completed', OR: [{ paidAt: { gte: start, lt: end } }, { paidAt: null, createdAt: { gte: start, lt: end } }] },
                select: { amount: true },
            }),
            database_1.prisma.payment.findMany({
                where: { method: { not: 'cash' }, status: 'completed', OR: [{ paidAt: { gte: start, lt: end } }, { paidAt: null, createdAt: { gte: start, lt: end } }] },
                select: { amount: true },
            }),
            database_1.prisma.refund.findMany({
                where: { status: 'completed', createdAt: { gte: start, lt: end } },
                select: { amount: true },
            }),
            database_1.prisma.expense.findMany({
                where: { incurredAt: { gte: start, lt: end } },
                select: { amount: true },
            }),
            database_1.prisma.dailyClose.findFirst({
                where: { businessDate: { lt: start } },
                orderBy: { businessDate: 'desc' },
            }),
        ]);
        const totalCash = round2(cashPayments.reduce((a, p) => a + num(p.amount), 0));
        const totalDigital = round2(digitalPayments.reduce((a, p) => a + num(p.amount), 0));
        const totalRefunds = round2(refunds.reduce((a, r) => a + num(r.amount), 0));
        const totalExpenses = round2(expenses.reduce((a, e) => a + num(e.amount), 0));
        const openingBalance = previous ? num(previous.expectedClosing) : 0;
        const expectedClosing = round2(openingBalance + totalCash + totalDigital - totalRefunds - totalExpenses);
        return {
            businessDate: normalizeDate(date).toISOString(),
            openingBalance,
            totalCash,
            totalDigital,
            totalRefunds,
            totalExpenses,
            expectedClosing,
        };
    }
    async closeDay(input) {
        const preview = await this.previewDailyClose(input.businessDate);
        const countedClosing = input.countedClosing != null ? round2(input.countedClosing) : null;
        const difference = countedClosing != null ? round2(countedClosing - preview.expectedClosing) : null;
        const businessDate = normalizeDate(input.businessDate);
        return database_1.prisma.dailyClose.upsert({
            where: { businessDate },
            update: {
                openingBalance: new client_1.Prisma.Decimal(preview.openingBalance),
                totalCash: new client_1.Prisma.Decimal(preview.totalCash),
                totalDigital: new client_1.Prisma.Decimal(preview.totalDigital),
                totalExpenses: new client_1.Prisma.Decimal(preview.totalExpenses),
                totalRefunds: new client_1.Prisma.Decimal(preview.totalRefunds),
                expectedClosing: new client_1.Prisma.Decimal(preview.expectedClosing),
                countedClosing: countedClosing != null ? new client_1.Prisma.Decimal(countedClosing) : null,
                difference: difference != null ? new client_1.Prisma.Decimal(difference) : null,
                status: input.countedClosing != null ? 'closed' : 'open',
                closedBy: input.closedBy,
                notes: input.notes,
            },
            create: {
                businessDate,
                openingBalance: new client_1.Prisma.Decimal(preview.openingBalance),
                totalCash: new client_1.Prisma.Decimal(preview.totalCash),
                totalDigital: new client_1.Prisma.Decimal(preview.totalDigital),
                totalExpenses: new client_1.Prisma.Decimal(preview.totalExpenses),
                totalRefunds: new client_1.Prisma.Decimal(preview.totalRefunds),
                expectedClosing: new client_1.Prisma.Decimal(preview.expectedClosing),
                countedClosing: countedClosing != null ? new client_1.Prisma.Decimal(countedClosing) : null,
                difference: difference != null ? new client_1.Prisma.Decimal(difference) : null,
                status: input.countedClosing != null ? 'closed' : 'open',
                closedBy: input.closedBy,
                notes: input.notes,
            },
        });
    }
    async listDailyCloses(filters) {
        const { page = 1, limit = 30 } = filters;
        const [closes, total] = await Promise.all([
            database_1.prisma.dailyClose.findMany({
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { businessDate: 'desc' },
            }),
            database_1.prisma.dailyClose.count(),
        ]);
        return { closes, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
    async getDailyClose(date) {
        const close = await database_1.prisma.dailyClose.findUnique({
            where: { businessDate: normalizeDate(date) },
        });
        if (!close) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'No daily close recorded for this date');
        }
        return close;
    }
}
exports.DailyCloseService = DailyCloseService;
exports.dailyCloseService = new DailyCloseService();
//# sourceMappingURL=dailyCloseService.js.map