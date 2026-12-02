"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.depositService = exports.DepositService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const refundService_1 = require("./refundService");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class DepositService {
    reference() {
        return `DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
    /**
     * Records an advance payment. Money actually received is mirrored into a
     * completed `Payment` (kind = deposit) so it flows through the money model
     * and ledger, while the `Deposit` row tracks the advance lifecycle.
     */
    async createDeposit(input) {
        if (input.amount <= 0) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Deposit amount must be greater than zero');
        }
        const reference = this.reference();
        const deposit = await database_1.prisma.$transaction(async (tx) => {
            await tx.payment.create({
                data: {
                    bookingId: input.bookingId ?? null,
                    amount: new client_1.Prisma.Decimal(input.amount),
                    method: input.method ?? 'cash',
                    status: 'completed',
                    kind: 'deposit',
                    provider: 'manual',
                    reference,
                    transactionId: reference,
                    paidAt: new Date(),
                    notes: input.notes,
                    createdBy: input.createdBy ?? input.receivedBy,
                },
            });
            return tx.deposit.create({
                data: {
                    bookingId: input.bookingId ?? null,
                    guestId: input.guestId ?? null,
                    amount: new client_1.Prisma.Decimal(input.amount),
                    method: input.method ?? 'cash',
                    status: 'held',
                    reference,
                    notes: input.notes,
                    receivedBy: input.receivedBy,
                },
            });
        });
        return deposit;
    }
    async applyDeposit(id, bookingId) {
        const deposit = await this.findOrThrow(id);
        if (deposit.status !== 'held') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Only held deposits can be applied');
        }
        return database_1.prisma.deposit.update({
            where: { id },
            data: {
                status: 'applied',
                appliedAt: new Date(),
                bookingId: bookingId ?? deposit.bookingId,
            },
        });
    }
    async refundDeposit(id, options) {
        const deposit = await this.findOrThrow(id);
        if (deposit.status === 'refunded') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'This deposit has already been refunded');
        }
        const payment = await database_1.prisma.payment.findFirst({ where: { reference: deposit.reference } });
        if (!payment) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Linked payment for this deposit was not found');
        }
        await refundService_1.refundService.createRefund({
            paymentId: payment.id,
            amount: num(deposit.amount),
            reason: options.reason,
            method: deposit.method,
            processedBy: options.processedBy,
        });
        return database_1.prisma.deposit.update({
            where: { id },
            data: { status: 'refunded', appliedAt: new Date() },
        });
    }
    async forfeitDeposit(id, notes) {
        const deposit = await this.findOrThrow(id);
        if (deposit.status !== 'held') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Only held deposits can be forfeited');
        }
        return database_1.prisma.deposit.update({
            where: { id },
            data: { status: 'forfeited', notes: notes ?? deposit.notes },
        });
    }
    async listDeposits(filters) {
        const { page = 1, limit = 20, status, bookingId } = filters;
        const where = {};
        if (status)
            where.status = status;
        if (bookingId)
            where.bookingId = bookingId;
        const [deposits, total] = await Promise.all([
            database_1.prisma.deposit.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { receivedAt: 'desc' },
                include: {
                    booking: { select: { bookingNumber: true } },
                    guest: { select: { firstName: true, lastName: true } },
                },
            }),
            database_1.prisma.deposit.count({ where }),
        ]);
        return { deposits, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
    async getDepositSummary() {
        const grouped = await database_1.prisma.deposit.groupBy({
            by: ['status'],
            _sum: { amount: true },
            _count: true,
        });
        const summary = {};
        for (const row of grouped) {
            summary[row.status] = { count: row._count, total: round2(num(row._sum?.amount)) };
        }
        return summary;
    }
    async findOrThrow(id) {
        const deposit = await database_1.prisma.deposit.findUnique({ where: { id } });
        if (!deposit) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Deposit not found');
        }
        return deposit;
    }
}
exports.DepositService = DepositService;
exports.depositService = new DepositService();
//# sourceMappingURL=depositService.js.map