import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma, CashDrawerStatus } from '@prisma/client';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export class CashDrawerService {
  async openSession(input: { openedBy: string; openingFloat?: number; notes?: string }) {
    const existing = await prisma.cashDrawerSession.findFirst({ where: { status: 'open' } });
    if (existing) {
      throw new ApiError(HttpStatus.CONFLICT, 'A cash drawer session is already open');
    }

    return prisma.cashDrawerSession.create({
      data: {
        openedBy: input.openedBy,
        openingFloat: new Prisma.Decimal(input.openingFloat ?? 0),
        expectedCash: new Prisma.Decimal(input.openingFloat ?? 0),
        status: 'open',
        notes: input.notes,
      },
    });
  }

  async getCurrentSession() {
    const session = await prisma.cashDrawerSession.findFirst({
      where: { status: 'open' },
      orderBy: { openedAt: 'desc' },
    });
    if (!session) return null;

    const movements = await this.getMovements(session.openedAt);
    const expectedCash = round2(
      num(session.openingFloat) + movements.cashIn - movements.cashOut
    );
    return { ...session, movements, expectedCash, difference: round2(expectedCash - num(session.openingFloat)) };
  }

  /** Cash taken in / paid out since a given moment, used for reconciliation. */
  async getMovements(since: Date) {
    const [payments, refunds, expenses] = await Promise.all([
      prisma.payment.findMany({
        where: { method: 'cash', status: 'completed', OR: [{ paidAt: { gte: since } }, { paidAt: null, createdAt: { gte: since } }] },
        select: { amount: true },
      }),
      prisma.refund.findMany({
        where: { method: 'cash', status: 'completed', createdAt: { gte: since } },
        select: { amount: true },
      }),
      prisma.expense.findMany({
        where: { method: 'cash', incurredAt: { gte: since } },
        select: { amount: true },
      }),
    ]);

    return {
      cashIn: round2(payments.reduce((a, p) => a + num(p.amount), 0)),
      refundsOut: round2(refunds.reduce((a, r) => a + num(r.amount), 0)),
      expensesOut: round2(expenses.reduce((a, e) => a + num(e.amount), 0)),
      cashOut: round2(
        refunds.reduce((a, r) => a + num(r.amount), 0) + expenses.reduce((a, e) => a + num(e.amount), 0)
      ),
    };
  }

  async closeSession(id: number, input: { countedCash: number; closedBy: string; notes?: string }) {
    const session = await prisma.cashDrawerSession.findUnique({ where: { id } });
    if (!session) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Cash drawer session not found');
    }
    if (session.status === 'closed') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This cash drawer session is already closed');
    }

    const movements = await this.getMovements(session.openedAt);
    const expectedCash = round2(num(session.openingFloat) + movements.cashIn - movements.cashOut);
    const countedCash = round2(input.countedCash);

    return prisma.cashDrawerSession.update({
      where: { id },
      data: {
        status: 'closed',
        expectedCash: new Prisma.Decimal(expectedCash),
        countedCash: new Prisma.Decimal(countedCash),
        difference: new Prisma.Decimal(round2(countedCash - expectedCash)),
        closedBy: input.closedBy,
        closedAt: new Date(),
        notes: input.notes ?? session.notes,
      },
    });
  }

  async listSessions(filters: { page?: number; limit?: number; status?: CashDrawerStatus }) {
    const { page = 1, limit = 20, status } = filters;
    const where: Prisma.CashDrawerSessionWhereInput = {};
    if (status) where.status = status;

    const [sessions, total] = await Promise.all([
      prisma.cashDrawerSession.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { openedAt: 'desc' },
      }),
      prisma.cashDrawerSession.count({ where }),
    ]);

    return { sessions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}

export const cashDrawerService = new CashDrawerService();
