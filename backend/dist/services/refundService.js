"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refundService = exports.RefundService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const mail_1 = require("../utils/mail");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class RefundService {
    reference() {
        return `RFD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
    /**
     * Records a refund against a completed payment. Tracks the refund in the
     * `refunds` table (audit) and keeps the payment's refundedAmount in sync.
     */
    async createRefund(input) {
        const payment = await database_1.prisma.payment.findUnique({
            where: { id: input.paymentId },
            include: { booking: { include: { guest: true } } },
        });
        if (!payment) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Payment not found');
        }
        if (payment.status === 'pending' || payment.status === 'failed') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Only completed payments can be refunded');
        }
        const alreadyRefunded = num(payment.refundedAmount);
        const remaining = round2(num(payment.amount) - alreadyRefunded);
        if (remaining <= 0) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'This payment has already been fully refunded');
        }
        const refundAmount = input.amount != null ? round2(input.amount) : remaining;
        if (refundAmount <= 0 || refundAmount > remaining) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Invalid refund amount. Maximum refundable is ${remaining}`);
        }
        const fullyRefunded = round2(alreadyRefunded + refundAmount) >= num(payment.amount);
        const refund = await database_1.prisma.$transaction(async (tx) => {
            const created = await tx.refund.create({
                data: {
                    paymentId: payment.id,
                    bookingId: payment.bookingId ?? null,
                    amount: new client_1.Prisma.Decimal(refundAmount),
                    currency: payment.currency,
                    method: input.method ?? payment.method,
                    status: 'completed',
                    reference: this.reference(),
                    reason: input.reason,
                    processedBy: input.processedBy,
                    processedAt: new Date(),
                },
            });
            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    refundedAmount: new client_1.Prisma.Decimal(round2(alreadyRefunded + refundAmount)),
                    status: fullyRefunded ? 'refunded' : payment.status,
                },
            });
            return created;
        });
        if (payment.booking?.guest?.email && payment.booking) {
            (0, mail_1.sendBookingRefundEmail)(payment.booking.guest.email, payment.booking, refundAmount).catch((err) => console.error('[BookingRefundEmailError]:', err));
        }
        return { refund, refundAmount, fullyRefunded };
    }
    async listRefunds(filters) {
        const { page = 1, limit = 20, status, bookingId, startDate, endDate } = filters;
        const where = {};
        if (status)
            where.status = status;
        if (bookingId)
            where.bookingId = bookingId;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate)
                where.createdAt.gte = startDate;
            if (endDate)
                where.createdAt.lte = endDate;
        }
        const [refunds, total] = await Promise.all([
            database_1.prisma.refund.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { payment: { select: { method: true, reference: true } }, booking: { select: { bookingNumber: true } } },
            }),
            database_1.prisma.refund.count({ where }),
        ]);
        return {
            refunds,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
    async getRefundSummary(range = {}) {
        const where = { status: 'completed' };
        if (range.startDate || range.endDate) {
            where.createdAt = {};
            if (range.startDate)
                where.createdAt.gte = range.startDate;
            if (range.endDate)
                where.createdAt.lte = range.endDate;
        }
        const agg = await database_1.prisma.refund.aggregate({ where, _sum: { amount: true }, _count: true });
        return {
            count: agg._count,
            total: round2(num(agg._sum?.amount)),
        };
    }
}
exports.RefundService = RefundService;
exports.refundService = new RefundService();
//# sourceMappingURL=refundService.js.map