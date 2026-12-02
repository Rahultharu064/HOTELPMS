import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { Prisma, TaxType, TaxAppliesTo } from '@prisma/client';

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value == null ? 0 : Number(value);

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export interface TaxRateInput {
  name: string;
  rate: number;
  type?: TaxType;
  appliesTo?: TaxAppliesTo;
  isDefault?: boolean;
  isActive?: boolean;
}

export class TaxService {
  async listTaxRates(activeOnly = false) {
    return prisma.taxRate.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });
  }

  async createTaxRate(input: TaxRateInput) {
    return prisma.$transaction(async (tx) => {
      if (input.isDefault) {
        await tx.taxRate.updateMany({ data: { isDefault: false } });
      }
      return tx.taxRate.create({
        data: {
          name: input.name,
          rate: new Prisma.Decimal(input.rate),
          type: input.type ?? 'percentage',
          appliesTo: input.appliesTo ?? 'all',
          isDefault: input.isDefault ?? false,
          isActive: input.isActive ?? true,
        },
      });
    });
  }

  async updateTaxRate(id: number, input: Partial<TaxRateInput>) {
    await this.findOrThrow(id);
    return prisma.$transaction(async (tx) => {
      if (input.isDefault) {
        await tx.taxRate.updateMany({ where: { id: { not: id } }, data: { isDefault: false } });
      }
      return tx.taxRate.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.rate !== undefined ? { rate: new Prisma.Decimal(input.rate) } : {}),
          ...(input.type !== undefined ? { type: input.type } : {}),
          ...(input.appliesTo !== undefined ? { appliesTo: input.appliesTo } : {}),
          ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
      });
    });
  }

  async deleteTaxRate(id: number) {
    await this.findOrThrow(id);
    await prisma.taxRate.delete({ where: { id } });
  }

  /** Resolves the tax rule to apply for a given context. */
  async resolveRate(appliesTo: TaxAppliesTo = 'all') {
    const candidates = await prisma.taxRate.findMany({
      where: { isActive: true, appliesTo: { in: [appliesTo, 'all'] } },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });
    return candidates[0] ?? null;
  }

  /** Computes tax for a base amount using the applicable active rate. */
  async computeTax(baseAmount: number, appliesTo: TaxAppliesTo = 'all') {
    const rate = await this.resolveRate(appliesTo);
    if (!rate) {
      return { name: null as string | null, rate: 0, taxAmount: 0 };
    }
    const rateValue = num(rate.rate);
    const taxAmount =
      rate.type === 'fixed' ? rateValue : round2((baseAmount * rateValue) / 100);
    return { name: rate.name, rate: rateValue, taxAmount: round2(taxAmount) };
  }

  private async findOrThrow(id: number) {
    const rate = await prisma.taxRate.findUnique({ where: { id } });
    if (!rate) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Tax rate not found');
    }
    return rate;
  }
}

export const taxService = new TaxService();
