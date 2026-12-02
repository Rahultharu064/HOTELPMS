import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma, ExpenseCategory, PaymentMethod } from '@prisma/client';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export interface ExpenseInput {
  category?: ExpenseCategory;
  vendor?: string;
  description?: string;
  amount: number;
  method?: PaymentMethod;
  reference?: string;
  receiptUrl?: string;
  incurredAt?: Date;
  createdBy?: string;
}

export class ExpenseService {
  async createExpense(input: ExpenseInput) {
    if (input.amount <= 0) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Expense amount must be greater than zero');
    }
    return prisma.expense.create({
      data: {
        category: input.category ?? 'miscellaneous',
        vendor: input.vendor,
        description: input.description,
        amount: new Prisma.Decimal(input.amount),
        method: input.method ?? 'cash',
        reference: input.reference,
        receiptUrl: input.receiptUrl,
        incurredAt: input.incurredAt ?? new Date(),
        createdBy: input.createdBy,
      },
    });
  }

  async listExpenses(filters: {
    page?: number;
    limit?: number;
    category?: ExpenseCategory;
    startDate?: Date;
    endDate?: Date;
  }) {
    const { page = 1, limit = 20, category, startDate, endDate } = filters;
    const where: Prisma.ExpenseWhereInput = {};
    if (category) where.category = category;
    if (startDate || endDate) {
      where.incurredAt = {};
      if (startDate) where.incurredAt.gte = startDate;
      if (endDate) where.incurredAt.lte = endDate;
    }

    const [expenses, total, agg] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { incurredAt: 'desc' },
      }),
      prisma.expense.count({ where }),
      prisma.expense.aggregate({ where, _sum: { amount: true } }),
    ]);

    return {
      expenses,
      totalAmount: round2(num(agg._sum?.amount)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getExpenseById(id: number) {
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Expense not found');
    }
    return expense;
  }

  async updateExpense(id: number, input: Partial<ExpenseInput>) {
    await this.getExpenseById(id);
    return prisma.expense.update({
      where: { id },
      data: {
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.vendor !== undefined ? { vendor: input.vendor } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.amount !== undefined ? { amount: new Prisma.Decimal(input.amount) } : {}),
        ...(input.method !== undefined ? { method: input.method } : {}),
        ...(input.reference !== undefined ? { reference: input.reference } : {}),
        ...(input.receiptUrl !== undefined ? { receiptUrl: input.receiptUrl } : {}),
        ...(input.incurredAt !== undefined ? { incurredAt: input.incurredAt } : {}),
      },
    });
  }

  async deleteExpense(id: number) {
    await this.getExpenseById(id);
    await prisma.expense.delete({ where: { id } });
  }

  async getExpenseSummary(range: { startDate?: Date; endDate?: Date } = {}) {
    const where: Prisma.ExpenseWhereInput = {};
    if (range.startDate || range.endDate) {
      where.incurredAt = {};
      if (range.startDate) where.incurredAt.gte = range.startDate;
      if (range.endDate) where.incurredAt.lte = range.endDate;
    }

    const grouped = await prisma.expense.groupBy({
      by: ['category'],
      where,
      _sum: { amount: true },
      _count: true,
    });

    const byCategory = grouped.map((row) => ({
      category: row.category,
      count: row._count,
      total: round2(num(row._sum?.amount)),
    }));
    const total = round2(byCategory.reduce((a, r) => a + r.total, 0));

    return { byCategory, total };
  }
}

export const expenseService = new ExpenseService();
