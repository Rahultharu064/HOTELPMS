"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.invoiceService = exports.InvoiceService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const financialService_1 = require("./financialService");
const taxService_1 = require("./taxService");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class InvoiceService {
    /** Atomically produces the next invoice number for the current year. */
    async nextInvoiceNumber() {
        const year = new Date().getFullYear();
        const seq = await database_1.prisma.invoiceSequence.upsert({
            where: { name: 'invoice' },
            update: { currentValue: { increment: 1 }, year },
            create: { name: 'invoice', prefix: 'INV', year, currentValue: 1 },
        });
        return `${seq.prefix}-${year}-${String(seq.currentValue).padStart(5, '0')}`;
    }
    async createInvoiceFromBooking(input) {
        const booking = await database_1.prisma.booking.findUnique({
            where: { id: input.bookingId },
            include: {
                guest: true,
                room: { select: { roomNumber: true, name: true } },
                serviceOrders: {
                    where: { status: { not: 'cancelled' } },
                    include: { items: { include: { service: { select: { name: true } } } } },
                },
            },
        });
        if (!booking) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Booking not found');
        }
        const money = await financialService_1.financialService.getMoneyModel(booking.id);
        const nights = Math.max(1, Math.ceil((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86400000));
        const lineItems = [
            {
                description: `Room ${booking.room?.roomNumber ?? ''} — ${nights} night(s)`,
                quantity: nights,
                unitPrice: round2(money.reservationAmount / nights),
                amount: money.reservationAmount,
            },
        ];
        for (const order of booking.serviceOrders) {
            for (const item of order.items) {
                lineItems.push({
                    description: item.service?.name ?? 'Service',
                    quantity: item.quantity,
                    unitPrice: num(item.price),
                    amount: round2(item.quantity * num(item.price)),
                });
            }
        }
        const subtotal = round2(money.reservationAmount + money.serviceAmount);
        const discountAmount = round2(num(booking.discountAmount));
        const taxable = Math.max(0, subtotal - discountAmount);
        const tax = await taxService_1.taxService.computeTax(taxable, 'all');
        const total = round2(taxable + tax.taxAmount);
        const amountPaid = money.amountPaid;
        const balance = round2(Math.max(0, total - amountPaid));
        const status = balance <= 0 && total > 0 ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'issued';
        const invoiceNumber = await this.nextInvoiceNumber();
        return database_1.prisma.invoice.create({
            data: {
                invoiceNumber,
                bookingId: booking.id,
                guestId: booking.guestId,
                subtotal: new client_1.Prisma.Decimal(subtotal),
                discountAmount: new client_1.Prisma.Decimal(discountAmount),
                taxAmount: new client_1.Prisma.Decimal(tax.taxAmount),
                total: new client_1.Prisma.Decimal(total),
                amountPaid: new client_1.Prisma.Decimal(amountPaid),
                balance: new client_1.Prisma.Decimal(balance),
                status,
                lineItems,
                notes: input.notes,
                dueDate: input.dueDate,
                createdBy: input.createdBy,
            },
            include: { booking: { select: { bookingNumber: true } }, guest: true },
        });
    }
    async listInvoices(filters) {
        const { page = 1, limit = 20, status, bookingId } = filters;
        const where = {};
        if (status)
            where.status = status;
        if (bookingId)
            where.bookingId = bookingId;
        const [invoices, total] = await Promise.all([
            database_1.prisma.invoice.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { booking: { select: { bookingNumber: true } }, guest: true },
            }),
            database_1.prisma.invoice.count({ where }),
        ]);
        return { invoices, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
    async getInvoiceById(id) {
        const invoice = await database_1.prisma.invoice.findUnique({
            where: { id },
            include: { booking: { select: { bookingNumber: true } }, guest: true },
        });
        if (!invoice) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Invoice not found');
        }
        return invoice;
    }
    async cancelInvoice(id) {
        await this.getInvoiceById(id);
        return database_1.prisma.invoice.update({ where: { id }, data: { status: 'cancelled' } });
    }
    /** Re-syncs an invoice's paid/balance fields from current payments. */
    async refreshInvoice(id) {
        const invoice = await this.getInvoiceById(id);
        if (!invoice.bookingId)
            return invoice;
        const money = await financialService_1.financialService.getMoneyModel(invoice.bookingId);
        const amountPaid = money.amountPaid;
        const balance = round2(Math.max(0, num(invoice.total) - amountPaid));
        const status = balance <= 0 && num(invoice.total) > 0 ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'issued';
        return database_1.prisma.invoice.update({
            where: { id },
            data: {
                amountPaid: new client_1.Prisma.Decimal(amountPaid),
                balance: new client_1.Prisma.Decimal(balance),
                status: invoice.status === 'cancelled' ? 'cancelled' : status,
            },
        });
    }
}
exports.InvoiceService = InvoiceService;
exports.invoiceService = new InvoiceService();
//# sourceMappingURL=invoiceService.js.map