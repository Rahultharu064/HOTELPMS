"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitPublicReviewSchema = exports.publicReviewTokenSchema = exports.createReviewRequestSchema = exports.updateJourneyStepSchema = exports.sendCommunicationSchema = exports.updateCampaignSchema = exports.createCampaignSchema = exports.previewSegmentRulesSchema = exports.updateSegmentSchema = exports.createSegmentSchema = exports.segmentRuleSchema = exports.updateCorporateSchema = exports.createCorporateSchema = exports.addGuestTagSchema = exports.updateGuestPreferenceSchema = exports.addGuestPreferenceSchema = exports.updateGuestCrmSchema = exports.guestTagParamSchema = exports.guestPrefIdParamSchema = exports.crmIdParamSchema = void 0;
const zod_1 = require("zod");
const idParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
});
const prefIdParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
        prefId: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
});
const tagParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
        tag: zod_1.z.string().min(1).max(50),
    }),
});
const vipLevelEnum = zod_1.z.enum(['none', 'silver', 'gold', 'platinum']);
const commChannelEnum = zod_1.z.enum(['email', 'whatsapp', 'sms']);
const campaignTypeEnum = zod_1.z.enum(['promotional', 'birthday', 'anniversary', 'winback', 'review', 'custom']);
const campaignStatusEnum = zod_1.z.enum(['draft', 'scheduled', 'running', 'completed', 'cancelled']);
const journeyAnchorEnum = zod_1.z.enum(['booking_confirmed', 'checkin', 'checkout']);
exports.crmIdParamSchema = idParamSchema;
exports.guestPrefIdParamSchema = prefIdParamSchema;
exports.guestTagParamSchema = tagParamSchema;
// ── Guest CRM Profile ──────────────────────────────────────────
exports.updateGuestCrmSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        dateOfBirth: zod_1.z.string().nullable().optional(),
        anniversaryDate: zod_1.z.string().nullable().optional(),
        vipLevel: vipLevelEnum.optional(),
        isCorporate: zod_1.z.boolean().optional(),
        corporateId: zod_1.z.number().int().positive().nullable().optional(),
        preferencesNote: zod_1.z.string().max(4000).nullable().optional(),
        internalNotes: zod_1.z.string().max(4000).nullable().optional(),
        marketingOptIn: zod_1.z.boolean().optional(),
        whatsappOptIn: zod_1.z.boolean().optional(),
        consentSource: zod_1.z.string().max(100).nullable().optional(),
    }),
});
exports.addGuestPreferenceSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        category: zod_1.z.string().min(1).max(50),
        value: zod_1.z.string().min(1).max(255),
        notes: zod_1.z.string().max(1000).nullable().optional(),
    }),
});
exports.updateGuestPreferenceSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().regex(/^\d+$/).transform(Number),
        prefId: zod_1.z.string().regex(/^\d+$/).transform(Number),
    }),
    body: zod_1.z.object({
        category: zod_1.z.string().min(1).max(50).optional(),
        value: zod_1.z.string().min(1).max(255).optional(),
        notes: zod_1.z.string().max(1000).nullable().optional(),
    }),
});
exports.addGuestTagSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        tag: zod_1.z.string().trim().min(1).max(50),
    }),
});
// ── Corporate Profiles ─────────────────────────────────────────
exports.createCorporateSchema = zod_1.z.object({
    body: zod_1.z.object({
        companyName: zod_1.z.string().trim().min(2).max(150),
        contactPerson: zod_1.z.string().max(150).nullable().optional(),
        email: zod_1.z.string().email().max(255).or(zod_1.z.literal('')).nullable().optional(),
        phone: zod_1.z.string().max(20).nullable().optional(),
        address: zod_1.z.string().max(1000).nullable().optional(),
        taxId: zod_1.z.string().max(100).nullable().optional(),
        negotiatedRate: zod_1.z.number().min(0).nullable().optional(),
        billingNotes: zod_1.z.string().max(2000).nullable().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
exports.updateCorporateSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        companyName: zod_1.z.string().trim().min(2).max(150).optional(),
        contactPerson: zod_1.z.string().max(150).nullable().optional(),
        email: zod_1.z.string().email().max(255).or(zod_1.z.literal('')).nullable().optional(),
        phone: zod_1.z.string().max(20).nullable().optional(),
        address: zod_1.z.string().max(1000).nullable().optional(),
        taxId: zod_1.z.string().max(100).nullable().optional(),
        negotiatedRate: zod_1.z.number().min(0).nullable().optional(),
        billingNotes: zod_1.z.string().max(2000).nullable().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
// ── Segments ───────────────────────────────────────────────────
exports.segmentRuleSchema = zod_1.z.object({
    field: zod_1.z.enum([
        'totalBookings',
        'totalSpent',
        'vipLevel',
        'isCorporate',
        'marketingOptIn',
        'whatsappOptIn',
        'country',
        'daysSinceLastStay',
        'tag',
    ]),
    op: zod_1.z.enum(['eq', 'neq', 'gte', 'lte', 'in', 'contains']),
    value: zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.boolean(), zod_1.z.array(zod_1.z.union([zod_1.z.string(), zod_1.z.number()]))]),
});
exports.createSegmentSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(100),
        description: zod_1.z.string().max(1000).nullable().optional(),
        rules: zod_1.z.array(exports.segmentRuleSchema).min(1, 'At least one segment rule is required'),
    }),
});
exports.updateSegmentSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(100).optional(),
        description: zod_1.z.string().max(1000).nullable().optional(),
        rules: zod_1.z.array(exports.segmentRuleSchema).min(1).optional(),
    }),
});
exports.previewSegmentRulesSchema = zod_1.z.object({
    body: zod_1.z.object({
        rules: zod_1.z.array(exports.segmentRuleSchema),
        channel: commChannelEnum.optional(),
        respectConsent: zod_1.z.boolean().optional(),
    }),
});
// ── Campaigns ──────────────────────────────────────────────────
exports.createCampaignSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(150),
        type: campaignTypeEnum.optional(),
        channel: commChannelEnum.optional(),
        segmentId: zod_1.z.number().int().positive().nullable().optional(),
        subject: zod_1.z.string().max(255).nullable().optional(),
        content: zod_1.z.string().min(1, 'Campaign content is required').max(10000),
        templateName: zod_1.z.string().max(100).nullable().optional(),
        templateLanguage: zod_1.z.string().max(10).nullable().optional(),
        scheduledAt: zod_1.z.string().nullable().optional(),
        status: campaignStatusEnum.optional(),
    }),
});
exports.updateCampaignSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(150).optional(),
        type: campaignTypeEnum.optional(),
        channel: commChannelEnum.optional(),
        segmentId: zod_1.z.number().int().positive().nullable().optional(),
        subject: zod_1.z.string().max(255).nullable().optional(),
        content: zod_1.z.string().min(1).max(10000).optional(),
        templateName: zod_1.z.string().max(100).nullable().optional(),
        templateLanguage: zod_1.z.string().max(10).nullable().optional(),
        scheduledAt: zod_1.z.string().nullable().optional(),
        status: campaignStatusEnum.optional(),
    }),
});
// ── Direct Communication ───────────────────────────────────────
exports.sendCommunicationSchema = zod_1.z.object({
    body: zod_1.z.object({
        guestId: zod_1.z.number().int().positive(),
        bookingId: zod_1.z.number().int().positive().optional(),
        channel: commChannelEnum,
        category: zod_1.z.string().max(50).optional(),
        template: zod_1.z.string().max(100).optional(),
        subject: zod_1.z.string().max(255).optional(),
        body: zod_1.z.string().min(1, 'Message body is required').max(10000),
        respectConsent: zod_1.z.boolean().optional(),
    }),
});
// ── Journey Steps ──────────────────────────────────────────────
exports.updateJourneyStepSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().regex(/^\d+$/).transform(Number) }),
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(120).optional(),
        description: zod_1.z.string().max(1000).nullable().optional(),
        channel: commChannelEnum.optional(),
        anchor: journeyAnchorEnum.optional(),
        offsetHours: zod_1.z.number().int().min(-720).max(8760).optional(),
        subject: zod_1.z.string().max(255).nullable().optional(),
        content: zod_1.z.string().max(10000).nullable().optional(),
        templateName: zod_1.z.string().max(100).nullable().optional(),
        templateLanguage: zod_1.z.string().max(10).nullable().optional(),
        isActive: zod_1.z.boolean().optional(),
        sortOrder: zod_1.z.number().int().min(0).optional(),
    }),
});
// ── Review Requests ────────────────────────────────────────────
exports.createReviewRequestSchema = zod_1.z.object({
    body: zod_1.z.object({
        guestId: zod_1.z.number().int().positive(),
        bookingId: zod_1.z.number().int().positive().optional(),
        channel: commChannelEnum.optional(),
    }),
});
exports.publicReviewTokenSchema = zod_1.z.object({
    params: zod_1.z.object({ token: zod_1.z.string().min(6).max(100) }),
});
exports.submitPublicReviewSchema = zod_1.z.object({
    params: zod_1.z.object({ token: zod_1.z.string().min(6).max(100) }),
    body: zod_1.z.object({
        rating: zod_1.z.number().int().min(1).max(5),
        comment: zod_1.z.string().max(2000).optional(),
    }),
});
//# sourceMappingURL=crmValidation.js.map