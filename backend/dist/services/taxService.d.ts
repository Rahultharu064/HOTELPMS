import { Prisma, TaxType, TaxAppliesTo } from '@prisma/client';
export interface TaxRateInput {
    name: string;
    rate: number;
    type?: TaxType;
    appliesTo?: TaxAppliesTo;
    isDefault?: boolean;
    isActive?: boolean;
}
export declare class TaxService {
    listTaxRates(activeOnly?: boolean): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: import(".prisma/client").$Enums.TaxType;
        isActive: boolean;
        rate: Prisma.Decimal;
        appliesTo: import(".prisma/client").$Enums.TaxAppliesTo;
        isDefault: boolean;
    }[]>;
    createTaxRate(input: TaxRateInput): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: import(".prisma/client").$Enums.TaxType;
        isActive: boolean;
        rate: Prisma.Decimal;
        appliesTo: import(".prisma/client").$Enums.TaxAppliesTo;
        isDefault: boolean;
    }>;
    updateTaxRate(id: number, input: Partial<TaxRateInput>): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: import(".prisma/client").$Enums.TaxType;
        isActive: boolean;
        rate: Prisma.Decimal;
        appliesTo: import(".prisma/client").$Enums.TaxAppliesTo;
        isDefault: boolean;
    }>;
    deleteTaxRate(id: number): Promise<void>;
    /** Resolves the tax rule to apply for a given context. */
    resolveRate(appliesTo?: TaxAppliesTo): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        type: import(".prisma/client").$Enums.TaxType;
        isActive: boolean;
        rate: Prisma.Decimal;
        appliesTo: import(".prisma/client").$Enums.TaxAppliesTo;
        isDefault: boolean;
    }>;
    /** Computes tax for a base amount using the applicable active rate. */
    computeTax(baseAmount: number, appliesTo?: TaxAppliesTo): Promise<{
        name: string | null;
        rate: number;
        taxAmount: number;
    }>;
    private findOrThrow;
}
export declare const taxService: TaxService;
//# sourceMappingURL=taxService.d.ts.map