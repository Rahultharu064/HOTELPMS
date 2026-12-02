import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma } from '@prisma/client';
import { financialService } from './financialService';
import { taxService } from './taxService';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export interface CreateInvoiceInput {
  bookingId: number;
  notes?: string;
  dueDate?: Date;
  createdBy?: string;
}

export class InvoiceService {
  /** Atomically produces the next invoice number for the current year. */
  private async nextInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const seq = await prisma.invoiceSequence.upsert({
      where: { name: 'invoice' },
      update: { currentValue: { increment: 1 }, year },
      create: { name: 'invoice', prefix: 'INV', year, currentValue: 1 },
    });
    return `${seq.prefix}-${year}-${String(seq.currentValue).padStart(5, '0')}`;
  }

  async createInvoiceFromBooking(input: CreateInvoiceInput) {
    const booking = await prisma.booking.findUnique({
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
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    const money = await financialService.getMoneyModel(booking.id);
    const nights = Math.max(
      1,
      Math.ceil((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86400000)
    );

    const lineItems: Array<{ description: string; quantity: number; unitPrice: number; amount: number }> = [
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
    const tax = await taxService.computeTax(taxable, 'all');
    const total = round2(taxable + tax.taxAmount);
    const amountPaid = money.amountPaid;
    const balance = round2(Math.max(0, total - amountPaid));

    const status = balance <= 0 && total > 0 ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'issued';

    const invoiceNumber = await this.nextInvoiceNumber();

    return prisma.invoice.create({
      data: {
        invoiceNumber,
        bookingId: booking.id,
        guestId: booking.guestId,
        subtotal: new Prisma.Decimal(subtotal),
        discountAmount: new Prisma.Decimal(discountAmount),
        taxAmount: new Prisma.Decimal(tax.taxAmount),
        total: new Prisma.Decimal(total),
        amountPaid: new Prisma.Decimal(amountPaid),
        balance: new Prisma.Decimal(balance),
        status,
        lineItems,
        notes: input.notes,
        dueDate: input.dueDate,
        createdBy: input.createdBy,
      },
      include: { booking: { select: { bookingNumber: true } }, guest: true },
    });
  }

  async listInvoices(filters: {
    page?: number;
    limit?: number;
    status?: string;
    bookingId?: number;
  }) {
    const { page = 1, limit = 20, status, bookingId } = filters;
    const where: Prisma.InvoiceWhereInput = {};
    if (status) where.status = status as any;
    if (bookingId) where.bookingId = bookingId;

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { booking: { select: { bookingNumber: true } }, guest: true },
      }),
      prisma.invoice.count({ where }),
    ]);

    return { invoices, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getInvoiceById(id: number) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { booking: { select: { bookingNumber: true } }, guest: true },
    });
    if (!invoice) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Invoice not found');
    }
    return invoice;
  }

  async cancelInvoice(id: number) {
    await this.getInvoiceById(id);
    return prisma.invoice.update({ where: { id }, data: { status: 'cancelled' } });
  }

  /** Re-syncs an invoice's paid/balance fields from current payments. */
  async refreshInvoice(id: number) {
    const invoice = await this.getInvoiceById(id);
    if (!invoice.bookingId) return invoice;

    const money = await financialService.getMoneyModel(invoice.bookingId);
    const amountPaid = money.amountPaid;
    const balance = round2(Math.max(0, num(invoice.total) - amountPaid));
    const status = balance <= 0 && num(invoice.total) > 0 ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'issued';

    return prisma.invoice.update({
      where: { id },
      data: {
        amountPaid: new Prisma.Decimal(amountPaid),
        balance: new Prisma.Decimal(balance),
        status: invoice.status === 'cancelled' ? 'cancelled' : status,
      },
    });
  }
}

export const invoiceService = new InvoiceService();
