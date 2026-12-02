"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expenseService = exports.ExpenseService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class ExpenseService {
    async createExpense(input) {
        if (input.amount <= 0) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Expense amount must be greater than zero');
        }
        return database_1.prisma.expense.create({
            data: {
                category: input.category ?? 'miscellaneous',
                vendor: input.vendor,
                description: input.description,
                amount: new client_1.Prisma.Decimal(input.amount),
                method: input.method ?? 'cash',
                reference: input.reference,
                receiptUrl: input.receiptUrl,
                incurredAt: input.incurredAt ?? new Date(),
                createdBy: input.createdBy,
            },
        });
    }
    async listExpenses(filters) {
        const { page = 1, limit = 20, category, startDate, endDate } = filters;
        const where = {};
        if (category)
            where.category = category;
        if (startDate || endDate) {
            where.incurredAt = {};
            if (startDate)
                where.incurredAt.gte = startDate;
            if (endDate)
                where.incurredAt.lte = endDate;
        }
        const [expenses, total, agg] = await Promise.all([
            database_1.prisma.expense.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { incurredAt: 'desc' },
            }),
            database_1.prisma.expense.count({ where }),
            database_1.prisma.expense.aggregate({ where, _sum: { amount: true } }),
        ]);
        return {
            expenses,
            totalAmount: round2(num(agg._sum?.amount)),
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
    async getExpenseById(id) {
        const expense = await database_1.prisma.expense.findUnique({ where: { id } });
        if (!expense) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Expense not found');
        }
        return expense;
    }
    async updateExpense(id, input) {
        await this.getExpenseById(id);
        return database_1.prisma.expense.update({
            where: { id },
            data: {
                ...(input.category !== undefined ? { category: input.category } : {}),
                ...(input.vendor !== undefined ? { vendor: input.vendor } : {}),
                ...(input.description !== undefined ? { description: input.description } : {}),
                ...(input.amount !== undefined ? { amount: new client_1.Prisma.Decimal(input.amount) } : {}),
                ...(input.method !== undefined ? { method: input.method } : {}),
                ...(input.reference !== undefined ? { reference: input.reference } : {}),
                ...(input.receiptUrl !== undefined ? { receiptUrl: input.receiptUrl } : {}),
                ...(input.incurredAt !== undefined ? { incurredAt: input.incurredAt } : {}),
            },
        });
    }
    async deleteExpense(id) {
        await this.getExpenseById(id);
        await database_1.prisma.expense.delete({ where: { id } });
    }
    async getExpenseSummary(range = {}) {
        const where = {};
        if (range.startDate || range.endDate) {
            where.incurredAt = {};
            if (range.startDate)
                where.incurredAt.gte = range.startDate;
            if (range.endDate)
                where.incurredAt.lte = range.endDate;
        }
        const grouped = await database_1.prisma.expense.groupBy({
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
exports.ExpenseService = ExpenseService;
exports.expenseService = new ExpenseService();
//# sourceMappingURL=expenseService.js.map