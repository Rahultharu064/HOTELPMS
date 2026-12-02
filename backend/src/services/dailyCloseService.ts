import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma } from '@prisma/client';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

const dayBounds = (date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

const normalizeDate = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export class DailyCloseService {
  /** Computes the day's expected totals without persisting anything. */
  async previewDailyClose(date: Date) {
    const { start, end } = dayBounds(date);

    const [cashPayments, digitalPayments, refunds, expenses, previous] = await Promise.all([
      prisma.payment.findMany({
        where: { method: 'cash', status: 'completed', OR: [{ paidAt: { gte: start, lt: end } }, { paidAt: null, createdAt: { gte: start, lt: end } }] },
        select: { amount: true },
      }),
      prisma.payment.findMany({
        where: { method: { not: 'cash' }, status: 'completed', OR: [{ paidAt: { gte: start, lt: end } }, { paidAt: null, createdAt: { gte: start, lt: end } }] },
        select: { amount: true },
      }),
      prisma.refund.findMany({
        where: { status: 'completed', createdAt: { gte: start, lt: end } },
        select: { amount: true },
      }),
      prisma.expense.findMany({
        where: { incurredAt: { gte: start, lt: end } },
        select: { amount: true },
      }),
      prisma.dailyClose.findFirst({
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

  async closeDay(input: { businessDate: Date; countedClosing?: number; closedBy?: string; notes?: string }) {
    const preview = await this.previewDailyClose(input.businessDate);
    const countedClosing = input.countedClosing != null ? round2(input.countedClosing) : null;
    const difference = countedClosing != null ? round2(countedClosing - preview.expectedClosing) : null;
    const businessDate = normalizeDate(input.businessDate);

    return prisma.dailyClose.upsert({
      where: { businessDate },
      update: {
        openingBalance: new Prisma.Decimal(preview.openingBalance),
        totalCash: new Prisma.Decimal(preview.totalCash),
        totalDigital: new Prisma.Decimal(preview.totalDigital),
        totalExpenses: new Prisma.Decimal(preview.totalExpenses),
        totalRefunds: new Prisma.Decimal(preview.totalRefunds),
        expectedClosing: new Prisma.Decimal(preview.expectedClosing),
        countedClosing: countedClosing != null ? new Prisma.Decimal(countedClosing) : null,
        difference: difference != null ? new Prisma.Decimal(difference) : null,
        status: input.countedClosing != null ? 'closed' : 'open',
        closedBy: input.closedBy,
        notes: input.notes,
      },
      create: {
        businessDate,
        openingBalance: new Prisma.Decimal(preview.openingBalance),
        totalCash: new Prisma.Decimal(preview.totalCash),
        totalDigital: new Prisma.Decimal(preview.totalDigital),
        totalExpenses: new Prisma.Decimal(preview.totalExpenses),
        totalRefunds: new Prisma.Decimal(preview.totalRefunds),
        expectedClosing: new Prisma.Decimal(preview.expectedClosing),
        countedClosing: countedClosing != null ? new Prisma.Decimal(countedClosing) : null,
        difference: difference != null ? new Prisma.Decimal(difference) : null,
        status: input.countedClosing != null ? 'closed' : 'open',
        closedBy: input.closedBy,
        notes: input.notes,
      },
    });
  }

  async listDailyCloses(filters: { page?: number; limit?: number }) {
    const { page = 1, limit = 30 } = filters;
    const [closes, total] = await Promise.all([
      prisma.dailyClose.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { businessDate: 'desc' },
      }),
      prisma.dailyClose.count(),
    ]);
    return { closes, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getDailyClose(date: Date) {
    const close = await prisma.dailyClose.findUnique({
      where: { businessDate: normalizeDate(date) },
    });
    if (!close) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'No daily close recorded for this date');
    }
    return close;
  }
}

export const dailyCloseService = new DailyCloseService();
