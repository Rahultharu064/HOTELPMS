import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma, DepositStatus, PaymentMethod } from '@prisma/client';
import { refundService } from './refundService';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export interface CreateDepositInput {
  bookingId?: number;
  guestId?: number;
  amount: number;
  method?: PaymentMethod;
  notes?: string;
  receivedBy?: string;
  createdBy?: string;
}

export class DepositService {
  private reference(): string {
    return `DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }

  /**
   * Records an advance payment. Money actually received is mirrored into a
   * completed `Payment` (kind = deposit) so it flows through the money model
   * and ledger, while the `Deposit` row tracks the advance lifecycle.
   */
  async createDeposit(input: CreateDepositInput) {
    if (input.amount <= 0) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Deposit amount must be greater than zero');
    }

    const reference = this.reference();

    const deposit = await prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          bookingId: input.bookingId ?? null,
          amount: new Prisma.Decimal(input.amount),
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
          amount: new Prisma.Decimal(input.amount),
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

  async applyDeposit(id: number, bookingId?: number) {
    const deposit = await this.findOrThrow(id);
    if (deposit.status !== 'held') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Only held deposits can be applied');
    }
    return prisma.deposit.update({
      where: { id },
      data: {
        status: 'applied',
        appliedAt: new Date(),
        bookingId: bookingId ?? deposit.bookingId,
      },
    });
  }

  async refundDeposit(id: number, options: { reason: string; processedBy?: string }) {
    const deposit = await this.findOrThrow(id);
    if (deposit.status === 'refunded') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This deposit has already been refunded');
    }

    const payment = await prisma.payment.findFirst({ where: { reference: deposit.reference } });
    if (!payment) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Linked payment for this deposit was not found');
    }

    await refundService.createRefund({
      paymentId: payment.id,
      amount: num(deposit.amount),
      reason: options.reason,
      method: deposit.method,
      processedBy: options.processedBy,
    });

    return prisma.deposit.update({
      where: { id },
      data: { status: 'refunded', appliedAt: new Date() },
    });
  }

  async forfeitDeposit(id: number, notes?: string) {
    const deposit = await this.findOrThrow(id);
    if (deposit.status !== 'held') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Only held deposits can be forfeited');
    }
    return prisma.deposit.update({
      where: { id },
      data: { status: 'forfeited', notes: notes ?? deposit.notes },
    });
  }

  async listDeposits(filters: {
    page?: number;
    limit?: number;
    status?: DepositStatus;
    bookingId?: number;
  }) {
    const { page = 1, limit = 20, status, bookingId } = filters;
    const where: Prisma.DepositWhereInput = {};
    if (status) where.status = status;
    if (bookingId) where.bookingId = bookingId;

    const [deposits, total] = await Promise.all([
      prisma.deposit.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { receivedAt: 'desc' },
        include: {
          booking: { select: { bookingNumber: true } },
          guest: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.deposit.count({ where }),
    ]);

    return { deposits, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getDepositSummary() {
    const grouped = await prisma.deposit.groupBy({
      by: ['status'],
      _sum: { amount: true },
      _count: true,
    });

    const summary: Record<string, { count: number; total: number }> = {};
    for (const row of grouped) {
      summary[row.status] = { count: row._count, total: round2(num(row._sum?.amount)) };
    }
    return summary;
  }

  private async findOrThrow(id: number) {
    const deposit = await prisma.deposit.findUnique({ where: { id } });
    if (!deposit) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Deposit not found');
    }
    return deposit;
  }
}

export const depositService = new DepositService();
