import { z } from 'zod';
export declare const createDepositSchema: z.ZodObject<{
    body: z.ZodObject<{
        bookingId: z.ZodOptional<z.ZodNumber>;
        guestId: z.ZodOptional<z.ZodNumber>;
        amount: z.ZodNumber;
        method: z.ZodOptional<z.ZodEnum<["cash", "esewa", "khalti"]>>;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        guestId?: number | undefined;
        bookingId?: number | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        notes?: string | undefined;
    }, {
        amount: number;
        guestId?: number | undefined;
        bookingId?: number | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        notes?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        amount: number;
        guestId?: number | undefined;
        bookingId?: number | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        notes?: string | undefined;
    };
}, {
    body: {
        amount: number;
        guestId?: number | undefined;
        bookingId?: number | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        notes?: string | undefined;
    };
}>;
export declare const applyDepositSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        bookingId: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        bookingId?: number | undefined;
    }, {
        bookingId?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        bookingId?: number | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        bookingId?: number | undefined;
    };
}>;
export declare const refundDepositSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        reason: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        reason: string;
    }, {
        reason: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        reason: string;
    };
}, {
    params: {
        id: string;
    };
    body: {
        reason: string;
    };
}>;
export declare const forfeitDepositSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        notes?: string | undefined;
    }, {
        notes?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        notes?: string | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        notes?: string | undefined;
    };
}>;
export declare const createTaxRateSchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        rate: z.ZodNumber;
        type: z.ZodOptional<z.ZodEnum<["percentage", "fixed"]>>;
        appliesTo: z.ZodOptional<z.ZodEnum<["room", "service", "all"]>>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        rate: number;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    }, {
        name: string;
        rate: number;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        rate: number;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    };
}, {
    body: {
        name: string;
        rate: number;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    };
}>;
export declare const updateTaxRateSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        rate: z.ZodOptional<z.ZodNumber>;
        type: z.ZodOptional<z.ZodEnum<["percentage", "fixed"]>>;
        appliesTo: z.ZodOptional<z.ZodEnum<["room", "service", "all"]>>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        rate?: number | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    }, {
        name?: string | undefined;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        rate?: number | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        name?: string | undefined;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        rate?: number | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        name?: string | undefined;
        type?: "fixed" | "percentage" | undefined;
        isActive?: boolean | undefined;
        rate?: number | undefined;
        appliesTo?: "room" | "service" | "all" | undefined;
        isDefault?: boolean | undefined;
    };
}>;
export declare const createInvoiceSchema: z.ZodObject<{
    body: z.ZodObject<{
        bookingId: z.ZodNumber;
        notes: z.ZodOptional<z.ZodString>;
        dueDate: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        bookingId: number;
        notes?: string | undefined;
        dueDate?: string | undefined;
    }, {
        bookingId: number;
        notes?: string | undefined;
        dueDate?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        bookingId: number;
        notes?: string | undefined;
        dueDate?: string | undefined;
    };
}, {
    body: {
        bookingId: number;
        notes?: string | undefined;
        dueDate?: string | undefined;
    };
}>;
export declare const invoiceIdSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
}, {
    params: {
        id: string;
    };
}>;
export declare const createExpenseSchema: z.ZodObject<{
    body: z.ZodObject<{
        category: z.ZodOptional<z.ZodEnum<["salaries", "utilities", "supplies", "maintenance", "marketing", "food_beverage", "rent", "transportation", "miscellaneous"]>>;
        vendor: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        amount: z.ZodNumber;
        method: z.ZodOptional<z.ZodEnum<["cash", "esewa", "khalti"]>>;
        reference: z.ZodOptional<z.ZodString>;
        receiptUrl: z.ZodOptional<z.ZodString>;
        incurredAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    }, {
        amount: number;
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        amount: number;
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    };
}, {
    body: {
        amount: number;
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    };
}>;
export declare const updateExpenseSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        category: z.ZodOptional<z.ZodEnum<["salaries", "utilities", "supplies", "maintenance", "marketing", "food_beverage", "rent", "transportation", "miscellaneous"]>>;
        vendor: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        amount: z.ZodOptional<z.ZodNumber>;
        method: z.ZodOptional<z.ZodEnum<["cash", "esewa", "khalti"]>>;
        reference: z.ZodOptional<z.ZodString>;
        receiptUrl: z.ZodOptional<z.ZodString>;
        incurredAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        amount?: number | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    }, {
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        amount?: number | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        amount?: number | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        description?: string | undefined;
        category?: "maintenance" | "salaries" | "utilities" | "supplies" | "marketing" | "food_beverage" | "rent" | "transportation" | "miscellaneous" | undefined;
        method?: "cash" | "esewa" | "khalti" | undefined;
        amount?: number | undefined;
        reference?: string | undefined;
        vendor?: string | undefined;
        receiptUrl?: string | undefined;
        incurredAt?: string | undefined;
    };
}>;
export declare const openCashDrawerSchema: z.ZodObject<{
    body: z.ZodObject<{
        openingFloat: z.ZodOptional<z.ZodNumber>;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        notes?: string | undefined;
        openingFloat?: number | undefined;
    }, {
        notes?: string | undefined;
        openingFloat?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        notes?: string | undefined;
        openingFloat?: number | undefined;
    };
}, {
    body: {
        notes?: string | undefined;
        openingFloat?: number | undefined;
    };
}>;
export declare const closeCashDrawerSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        countedCash: z.ZodNumber;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        countedCash: number;
        notes?: string | undefined;
    }, {
        countedCash: number;
        notes?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        countedCash: number;
        notes?: string | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        countedCash: number;
        notes?: string | undefined;
    };
}>;
export declare const closeDaySchema: z.ZodObject<{
    body: z.ZodObject<{
        businessDate: z.ZodOptional<z.ZodString>;
        countedClosing: z.ZodOptional<z.ZodNumber>;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        notes?: string | undefined;
        businessDate?: string | undefined;
        countedClosing?: number | undefined;
    }, {
        notes?: string | undefined;
        businessDate?: string | undefined;
        countedClosing?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        notes?: string | undefined;
        businessDate?: string | undefined;
        countedClosing?: number | undefined;
    };
}, {
    body: {
        notes?: string | undefined;
        businessDate?: string | undefined;
        countedClosing?: number | undefined;
    };
}>;
//# sourceMappingURL=financialValidation.d.ts.map