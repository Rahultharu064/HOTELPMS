"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taxService = exports.TaxService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const num = (value) => value == null ? 0 : Number(value);
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
class TaxService {
    async listTaxRates(activeOnly = false) {
        return database_1.prisma.taxRate.findMany({
            where: activeOnly ? { isActive: true } : undefined,
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        });
    }
    async createTaxRate(input) {
        return database_1.prisma.$transaction(async (tx) => {
            if (input.isDefault) {
                await tx.taxRate.updateMany({ data: { isDefault: false } });
            }
            return tx.taxRate.create({
                data: {
                    name: input.name,
                    rate: new client_1.Prisma.Decimal(input.rate),
                    type: input.type ?? 'percentage',
                    appliesTo: input.appliesTo ?? 'all',
                    isDefault: input.isDefault ?? false,
                    isActive: input.isActive ?? true,
                },
            });
        });
    }
    async updateTaxRate(id, input) {
        await this.findOrThrow(id);
        return database_1.prisma.$transaction(async (tx) => {
            if (input.isDefault) {
                await tx.taxRate.updateMany({ where: { id: { not: id } }, data: { isDefault: false } });
            }
            return tx.taxRate.update({
                where: { id },
                data: {
                    ...(input.name !== undefined ? { name: input.name } : {}),
                    ...(input.rate !== undefined ? { rate: new client_1.Prisma.Decimal(input.rate) } : {}),
                    ...(input.type !== undefined ? { type: input.type } : {}),
                    ...(input.appliesTo !== undefined ? { appliesTo: input.appliesTo } : {}),
                    ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
                    ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
                },
            });
        });
    }
    async deleteTaxRate(id) {
        await this.findOrThrow(id);
        await database_1.prisma.taxRate.delete({ where: { id } });
    }
    /** Resolves the tax rule to apply for a given context. */
    async resolveRate(appliesTo = 'all') {
        const candidates = await database_1.prisma.taxRate.findMany({
            where: { isActive: true, appliesTo: { in: [appliesTo, 'all'] } },
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        });
        return candidates[0] ?? null;
    }
    /** Computes tax for a base amount using the applicable active rate. */
    async computeTax(baseAmount, appliesTo = 'all') {
        const rate = await this.resolveRate(appliesTo);
        if (!rate) {
            return { name: null, rate: 0, taxAmount: 0 };
        }
        const rateValue = num(rate.rate);
        const taxAmount = rate.type === 'fixed' ? rateValue : round2((baseAmount * rateValue) / 100);
        return { name: rate.name, rate: rateValue, taxAmount: round2(taxAmount) };
    }
    async findOrThrow(id) {
        const rate = await database_1.prisma.taxRate.findUnique({ where: { id } });
        if (!rate) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Tax rate not found');
        }
        return rate;
    }
}
exports.TaxService = TaxService;
exports.taxService = new TaxService();
//# sourceMappingURL=taxService.js.map