import { z } from 'zod';
export declare const crmIdParamSchema: z.ZodObject<{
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
export declare const guestPrefIdParamSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
        prefId: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
        prefId: number;
    }, {
        id: string;
        prefId: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
        prefId: number;
    };
}, {
    params: {
        id: string;
        prefId: string;
    };
}>;
export declare const guestTagParamSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
        tag: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: number;
        tag: string;
    }, {
        id: string;
        tag: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
        tag: string;
    };
}, {
    params: {
        id: string;
        tag: string;
    };
}>;
export declare const updateGuestCrmSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        dateOfBirth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        anniversaryDate: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        vipLevel: z.ZodOptional<z.ZodEnum<["none", "silver", "gold", "platinum"]>>;
        isCorporate: z.ZodOptional<z.ZodBoolean>;
        corporateId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        preferencesNote: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        internalNotes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        marketingOptIn: z.ZodOptional<z.ZodBoolean>;
        whatsappOptIn: z.ZodOptional<z.ZodBoolean>;
        consentSource: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        dateOfBirth?: string | null | undefined;
        anniversaryDate?: string | null | undefined;
        vipLevel?: "none" | "silver" | "gold" | "platinum" | undefined;
        isCorporate?: boolean | undefined;
        corporateId?: number | null | undefined;
        preferencesNote?: string | null | undefined;
        internalNotes?: string | null | undefined;
        marketingOptIn?: boolean | undefined;
        whatsappOptIn?: boolean | undefined;
        consentSource?: string | null | undefined;
    }, {
        dateOfBirth?: string | null | undefined;
        anniversaryDate?: string | null | undefined;
        vipLevel?: "none" | "silver" | "gold" | "platinum" | undefined;
        isCorporate?: boolean | undefined;
        corporateId?: number | null | undefined;
        preferencesNote?: string | null | undefined;
        internalNotes?: string | null | undefined;
        marketingOptIn?: boolean | undefined;
        whatsappOptIn?: boolean | undefined;
        consentSource?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        dateOfBirth?: string | null | undefined;
        anniversaryDate?: string | null | undefined;
        vipLevel?: "none" | "silver" | "gold" | "platinum" | undefined;
        isCorporate?: boolean | undefined;
        corporateId?: number | null | undefined;
        preferencesNote?: string | null | undefined;
        internalNotes?: string | null | undefined;
        marketingOptIn?: boolean | undefined;
        whatsappOptIn?: boolean | undefined;
        consentSource?: string | null | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        dateOfBirth?: string | null | undefined;
        anniversaryDate?: string | null | undefined;
        vipLevel?: "none" | "silver" | "gold" | "platinum" | undefined;
        isCorporate?: boolean | undefined;
        corporateId?: number | null | undefined;
        preferencesNote?: string | null | undefined;
        internalNotes?: string | null | undefined;
        marketingOptIn?: boolean | undefined;
        whatsappOptIn?: boolean | undefined;
        consentSource?: string | null | undefined;
    };
}>;
export declare const addGuestPreferenceSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        category: z.ZodString;
        value: z.ZodString;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        value: string;
        category: string;
        notes?: string | null | undefined;
    }, {
        value: string;
        category: string;
        notes?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        value: string;
        category: string;
        notes?: string | null | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        value: string;
        category: string;
        notes?: string | null | undefined;
    };
}>;
export declare const updateGuestPreferenceSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
        prefId: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
        prefId: number;
    }, {
        id: string;
        prefId: string;
    }>;
    body: z.ZodObject<{
        category: z.ZodOptional<z.ZodString>;
        value: z.ZodOptional<z.ZodString>;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        value?: string | undefined;
        category?: string | undefined;
        notes?: string | null | undefined;
    }, {
        value?: string | undefined;
        category?: string | undefined;
        notes?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
        prefId: number;
    };
    body: {
        value?: string | undefined;
        category?: string | undefined;
        notes?: string | null | undefined;
    };
}, {
    params: {
        id: string;
        prefId: string;
    };
    body: {
        value?: string | undefined;
        category?: string | undefined;
        notes?: string | null | undefined;
    };
}>;
export declare const addGuestTagSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        tag: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        tag: string;
    }, {
        tag: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        tag: string;
    };
}, {
    params: {
        id: string;
    };
    body: {
        tag: string;
    };
}>;
export declare const createCorporateSchema: z.ZodObject<{
    body: z.ZodObject<{
        companyName: z.ZodString;
        contactPerson: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        email: z.ZodOptional<z.ZodNullable<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>>;
        phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        taxId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        negotiatedRate: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        billingNotes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        companyName: string;
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    }, {
        companyName: string;
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        companyName: string;
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    };
}, {
    body: {
        companyName: string;
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    };
}>;
export declare const updateCorporateSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        companyName: z.ZodOptional<z.ZodString>;
        contactPerson: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        email: z.ZodOptional<z.ZodNullable<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>>;
        phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        taxId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        negotiatedRate: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        billingNotes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        companyName?: string | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    }, {
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        companyName?: string | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        companyName?: string | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        email?: string | null | undefined;
        phone?: string | null | undefined;
        address?: string | null | undefined;
        isActive?: boolean | undefined;
        companyName?: string | undefined;
        contactPerson?: string | null | undefined;
        taxId?: string | null | undefined;
        negotiatedRate?: number | null | undefined;
        billingNotes?: string | null | undefined;
    };
}>;
export declare const segmentRuleSchema: z.ZodObject<{
    field: z.ZodEnum<["totalBookings", "totalSpent", "vipLevel", "isCorporate", "marketingOptIn", "whatsappOptIn", "country", "daysSinceLastStay", "tag"]>;
    op: z.ZodEnum<["eq", "neq", "gte", "lte", "in", "contains"]>;
    value: z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodUnion<[z.ZodString, z.ZodNumber]>, "many">]>;
}, "strip", z.ZodTypeAny, {
    value: string | number | boolean | (string | number)[];
    field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
    op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
}, {
    value: string | number | boolean | (string | number)[];
    field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
    op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
}>;
export declare const createSegmentSchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        rules: z.ZodArray<z.ZodObject<{
            field: z.ZodEnum<["totalBookings", "totalSpent", "vipLevel", "isCorporate", "marketingOptIn", "whatsappOptIn", "country", "daysSinceLastStay", "tag"]>;
            op: z.ZodEnum<["eq", "neq", "gte", "lte", "in", "contains"]>;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodUnion<[z.ZodString, z.ZodNumber]>, "many">]>;
        }, "strip", z.ZodTypeAny, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        name: string;
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        description?: string | null | undefined;
    }, {
        name: string;
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        description?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        description?: string | null | undefined;
    };
}, {
    body: {
        name: string;
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        description?: string | null | undefined;
    };
}>;
export declare const updateSegmentSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        rules: z.ZodOptional<z.ZodArray<z.ZodObject<{
            field: z.ZodEnum<["totalBookings", "totalSpent", "vipLevel", "isCorporate", "marketingOptIn", "whatsappOptIn", "country", "daysSinceLastStay", "tag"]>;
            op: z.ZodEnum<["eq", "neq", "gte", "lte", "in", "contains"]>;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodUnion<[z.ZodString, z.ZodNumber]>, "many">]>;
        }, "strip", z.ZodTypeAny, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        description?: string | null | undefined;
        rules?: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[] | undefined;
    }, {
        name?: string | undefined;
        description?: string | null | undefined;
        rules?: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[] | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        rules?: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[] | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        name?: string | undefined;
        description?: string | null | undefined;
        rules?: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[] | undefined;
    };
}>;
export declare const previewSegmentRulesSchema: z.ZodObject<{
    body: z.ZodObject<{
        rules: z.ZodArray<z.ZodObject<{
            field: z.ZodEnum<["totalBookings", "totalSpent", "vipLevel", "isCorporate", "marketingOptIn", "whatsappOptIn", "country", "daysSinceLastStay", "tag"]>;
            op: z.ZodEnum<["eq", "neq", "gte", "lte", "in", "contains"]>;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodUnion<[z.ZodString, z.ZodNumber]>, "many">]>;
        }, "strip", z.ZodTypeAny, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }, {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }>, "many">;
        channel: z.ZodOptional<z.ZodEnum<["email", "whatsapp", "sms"]>>;
        respectConsent: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        channel?: "email" | "whatsapp" | "sms" | undefined;
        respectConsent?: boolean | undefined;
    }, {
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        channel?: "email" | "whatsapp" | "sms" | undefined;
        respectConsent?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        channel?: "email" | "whatsapp" | "sms" | undefined;
        respectConsent?: boolean | undefined;
    };
}, {
    body: {
        rules: {
            value: string | number | boolean | (string | number)[];
            field: "country" | "totalBookings" | "totalSpent" | "vipLevel" | "isCorporate" | "marketingOptIn" | "whatsappOptIn" | "tag" | "daysSinceLastStay";
            op: "contains" | "lte" | "gte" | "in" | "eq" | "neq";
        }[];
        channel?: "email" | "whatsapp" | "sms" | undefined;
        respectConsent?: boolean | undefined;
    };
}>;
export declare const createCampaignSchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        type: z.ZodOptional<z.ZodEnum<["promotional", "birthday", "anniversary", "winback", "review", "custom"]>>;
        channel: z.ZodOptional<z.ZodEnum<["email", "whatsapp", "sms"]>>;
        segmentId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        subject: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        content: z.ZodString;
        templateName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        templateLanguage: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        scheduledAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<["draft", "scheduled", "running", "completed", "cancelled"]>>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        content: string;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    }, {
        name: string;
        content: string;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        content: string;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    };
}, {
    body: {
        name: string;
        content: string;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    };
}>;
export declare const updateCampaignSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodEnum<["promotional", "birthday", "anniversary", "winback", "review", "custom"]>>;
        channel: z.ZodOptional<z.ZodEnum<["email", "whatsapp", "sms"]>>;
        segmentId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        subject: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        content: z.ZodOptional<z.ZodString>;
        templateName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        templateLanguage: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        scheduledAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodOptional<z.ZodEnum<["draft", "scheduled", "running", "completed", "cancelled"]>>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        content?: string | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    }, {
        name?: string | undefined;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        content?: string | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        name?: string | undefined;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        content?: string | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        name?: string | undefined;
        status?: "cancelled" | "draft" | "scheduled" | "running" | "completed" | undefined;
        type?: "review" | "custom" | "promotional" | "birthday" | "anniversary" | "winback" | undefined;
        subject?: string | null | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        segmentId?: number | null | undefined;
        content?: string | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        scheduledAt?: string | null | undefined;
    };
}>;
export declare const sendCommunicationSchema: z.ZodObject<{
    body: z.ZodObject<{
        guestId: z.ZodNumber;
        bookingId: z.ZodOptional<z.ZodNumber>;
        channel: z.ZodEnum<["email", "whatsapp", "sms"]>;
        category: z.ZodOptional<z.ZodString>;
        template: z.ZodOptional<z.ZodString>;
        subject: z.ZodOptional<z.ZodString>;
        body: z.ZodString;
        respectConsent: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        body: string;
        guestId: number;
        channel: "email" | "whatsapp" | "sms";
        bookingId?: number | undefined;
        category?: string | undefined;
        subject?: string | undefined;
        template?: string | undefined;
        respectConsent?: boolean | undefined;
    }, {
        body: string;
        guestId: number;
        channel: "email" | "whatsapp" | "sms";
        bookingId?: number | undefined;
        category?: string | undefined;
        subject?: string | undefined;
        template?: string | undefined;
        respectConsent?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        body: string;
        guestId: number;
        channel: "email" | "whatsapp" | "sms";
        bookingId?: number | undefined;
        category?: string | undefined;
        subject?: string | undefined;
        template?: string | undefined;
        respectConsent?: boolean | undefined;
    };
}, {
    body: {
        body: string;
        guestId: number;
        channel: "email" | "whatsapp" | "sms";
        bookingId?: number | undefined;
        category?: string | undefined;
        subject?: string | undefined;
        template?: string | undefined;
        respectConsent?: boolean | undefined;
    };
}>;
export declare const updateJourneyStepSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodEffects<z.ZodString, number, string>;
    }, "strip", z.ZodTypeAny, {
        id: number;
    }, {
        id: string;
    }>;
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        channel: z.ZodOptional<z.ZodEnum<["email", "whatsapp", "sms"]>>;
        anchor: z.ZodOptional<z.ZodEnum<["booking_confirmed", "checkin", "checkout"]>>;
        offsetHours: z.ZodOptional<z.ZodNumber>;
        subject: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        content: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        templateName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        templateLanguage: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isActive: z.ZodOptional<z.ZodBoolean>;
        sortOrder: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        anchor?: "booking_confirmed" | "checkin" | "checkout" | undefined;
        name?: string | undefined;
        description?: string | null | undefined;
        sortOrder?: number | undefined;
        subject?: string | null | undefined;
        isActive?: boolean | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        content?: string | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        offsetHours?: number | undefined;
    }, {
        anchor?: "booking_confirmed" | "checkin" | "checkout" | undefined;
        name?: string | undefined;
        description?: string | null | undefined;
        sortOrder?: number | undefined;
        subject?: string | null | undefined;
        isActive?: boolean | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        content?: string | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        offsetHours?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: number;
    };
    body: {
        anchor?: "booking_confirmed" | "checkin" | "checkout" | undefined;
        name?: string | undefined;
        description?: string | null | undefined;
        sortOrder?: number | undefined;
        subject?: string | null | undefined;
        isActive?: boolean | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        content?: string | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        offsetHours?: number | undefined;
    };
}, {
    params: {
        id: string;
    };
    body: {
        anchor?: "booking_confirmed" | "checkin" | "checkout" | undefined;
        name?: string | undefined;
        description?: string | null | undefined;
        sortOrder?: number | undefined;
        subject?: string | null | undefined;
        isActive?: boolean | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
        content?: string | null | undefined;
        templateName?: string | null | undefined;
        templateLanguage?: string | null | undefined;
        offsetHours?: number | undefined;
    };
}>;
export declare const createReviewRequestSchema: z.ZodObject<{
    body: z.ZodObject<{
        guestId: z.ZodNumber;
        bookingId: z.ZodOptional<z.ZodNumber>;
        channel: z.ZodOptional<z.ZodEnum<["email", "whatsapp", "sms"]>>;
    }, "strip", z.ZodTypeAny, {
        guestId: number;
        bookingId?: number | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
    }, {
        guestId: number;
        bookingId?: number | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        guestId: number;
        bookingId?: number | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
    };
}, {
    body: {
        guestId: number;
        bookingId?: number | undefined;
        channel?: "email" | "whatsapp" | "sms" | undefined;
    };
}>;
export declare const publicReviewTokenSchema: z.ZodObject<{
    params: z.ZodObject<{
        token: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        token: string;
    }, {
        token: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        token: string;
    };
}, {
    params: {
        token: string;
    };
}>;
export declare const submitPublicReviewSchema: z.ZodObject<{
    params: z.ZodObject<{
        token: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        token: string;
    }, {
        token: string;
    }>;
    body: z.ZodObject<{
        rating: z.ZodNumber;
        comment: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        rating: number;
        comment?: string | undefined;
    }, {
        rating: number;
        comment?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        token: string;
    };
    body: {
        rating: number;
        comment?: string | undefined;
    };
}, {
    params: {
        token: string;
    };
    body: {
        rating: number;
        comment?: string | undefined;
    };
}>;
//# sourceMappingURL=crmValidation.d.ts.map