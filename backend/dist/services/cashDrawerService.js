"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cashDrawerService = exports.CashDrawerService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class CashDrawerService {
    async openSession(input) {
        const existing = await database_1.prisma.cashDrawerSession.findFirst({ where: { status: 'open' } });
        if (existing) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'A cash drawer session is already open');
        }
        return database_1.prisma.cashDrawerSession.create({
            data: {
                openedBy: input.openedBy,
                openingFloat: new client_1.Prisma.Decimal(input.openingFloat ?? 0),
                expectedCash: new client_1.Prisma.Decimal(input.openingFloat ?? 0),
                status: 'open',
                notes: input.notes,
            },
        });
    }
    async getCurrentSession() {
        const session = await database_1.prisma.cashDrawerSession.findFirst({
            where: { status: 'open' },
            orderBy: { openedAt: 'desc' },
        });
        if (!session)
            return null;
        const movements = await this.getMovements(session.openedAt);
        const expectedCash = round2(num(session.openingFloat) + movements.cashIn - movements.cashOut);
        return { ...session, movements, expectedCash, difference: round2(expectedCash - num(session.openingFloat)) };
    }
    /** Cash taken in / paid out since a given moment, used for reconciliation. */
    async getMovements(since) {
        const [payments, refunds, expenses] = await Promise.all([
            database_1.prisma.payment.findMany({
                where: { method: 'cash', status: 'completed', OR: [{ paidAt: { gte: since } }, { paidAt: null, createdAt: { gte: since } }] },
                select: { amount: true },
            }),
            database_1.prisma.refund.findMany({
                where: { method: 'cash', status: 'completed', createdAt: { gte: since } },
                select: { amount: true },
            }),
            database_1.prisma.expense.findMany({
                where: { method: 'cash', incurredAt: { gte: since } },
                select: { amount: true },
            }),
        ]);
        return {
            cashIn: round2(payments.reduce((a, p) => a + num(p.amount), 0)),
            refundsOut: round2(refunds.reduce((a, r) => a + num(r.amount), 0)),
            expensesOut: round2(expenses.reduce((a, e) => a + num(e.amount), 0)),
            cashOut: round2(refunds.reduce((a, r) => a + num(r.amount), 0) + expenses.reduce((a, e) => a + num(e.amount), 0)),
        };
    }
    async closeSession(id, input) {
        const session = await database_1.prisma.cashDrawerSession.findUnique({ where: { id } });
        if (!session) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Cash drawer session not found');
        }
        if (session.status === 'closed') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'This cash drawer session is already closed');
        }
        const movements = await this.getMovements(session.openedAt);
        const expectedCash = round2(num(session.openingFloat) + movements.cashIn - movements.cashOut);
        const countedCash = round2(input.countedCash);
        return database_1.prisma.cashDrawerSession.update({
            where: { id },
            data: {
                status: 'closed',
                expectedCash: new client_1.Prisma.Decimal(expectedCash),
                countedCash: new client_1.Prisma.Decimal(countedCash),
                difference: new client_1.Prisma.Decimal(round2(countedCash - expectedCash)),
                closedBy: input.closedBy,
                closedAt: new Date(),
                notes: input.notes ?? session.notes,
            },
        });
    }
    async listSessions(filters) {
        const { page = 1, limit = 20, status } = filters;
        const where = {};
        if (status)
            where.status = status;
        const [sessions, total] = await Promise.all([
            database_1.prisma.cashDrawerSession.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { openedAt: 'desc' },
            }),
            database_1.prisma.cashDrawerSession.count({ where }),
        ]);
        return { sessions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
}
exports.CashDrawerService = CashDrawerService;
exports.cashDrawerService = new CashDrawerService();
//# sourceMappingURL=cashDrawerService.js.map