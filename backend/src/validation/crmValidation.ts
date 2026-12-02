import { z } from 'zod';

const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
  }),
});

const prefIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
    prefId: z.string().regex(/^\d+$/).transform(Number),
  }),
});

const tagParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
    tag: z.string().min(1).max(50),
  }),
});

const vipLevelEnum = z.enum(['none', 'silver', 'gold', 'platinum']);
const commChannelEnum = z.enum(['email', 'whatsapp', 'sms']);
const campaignTypeEnum = z.enum(['promotional', 'birthday', 'anniversary', 'winback', 'review', 'custom']);
const campaignStatusEnum = z.enum(['draft', 'scheduled', 'running', 'completed', 'cancelled']);
const journeyAnchorEnum = z.enum(['booking_confirmed', 'checkin', 'checkout']);

export const crmIdParamSchema = idParamSchema;
export const guestPrefIdParamSchema = prefIdParamSchema;
export const guestTagParamSchema = tagParamSchema;

// ── Guest CRM Profile ──────────────────────────────────────────
export const updateGuestCrmSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    dateOfBirth: z.string().nullable().optional(),
    anniversaryDate: z.string().nullable().optional(),
    vipLevel: vipLevelEnum.optional(),
    isCorporate: z.boolean().optional(),
    corporateId: z.number().int().positive().nullable().optional(),
    preferencesNote: z.string().max(4000).nullable().optional(),
    internalNotes: z.string().max(4000).nullable().optional(),
    marketingOptIn: z.boolean().optional(),
    whatsappOptIn: z.boolean().optional(),
    consentSource: z.string().max(100).nullable().optional(),
  }),
});

export const addGuestPreferenceSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    category: z.string().min(1).max(50),
    value: z.string().min(1).max(255),
    notes: z.string().max(1000).nullable().optional(),
  }),
});

export const updateGuestPreferenceSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/).transform(Number),
    prefId: z.string().regex(/^\d+$/).transform(Number),
  }),
  body: z.object({
    category: z.string().min(1).max(50).optional(),
    value: z.string().min(1).max(255).optional(),
    notes: z.string().max(1000).nullable().optional(),
  }),
});

export const addGuestTagSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    tag: z.string().trim().min(1).max(50),
  }),
});

// ── Corporate Profiles ─────────────────────────────────────────
export const createCorporateSchema = z.object({
  body: z.object({
    companyName: z.string().trim().min(2).max(150),
    contactPerson: z.string().max(150).nullable().optional(),
    email: z.string().email().max(255).or(z.literal('')).nullable().optional(),
    phone: z.string().max(20).nullable().optional(),
    address: z.string().max(1000).nullable().optional(),
    taxId: z.string().max(100).nullable().optional(),
    negotiatedRate: z.number().min(0).nullable().optional(),
    billingNotes: z.string().max(2000).nullable().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateCorporateSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    companyName: z.string().trim().min(2).max(150).optional(),
    contactPerson: z.string().max(150).nullable().optional(),
    email: z.string().email().max(255).or(z.literal('')).nullable().optional(),
    phone: z.string().max(20).nullable().optional(),
    address: z.string().max(1000).nullable().optional(),
    taxId: z.string().max(100).nullable().optional(),
    negotiatedRate: z.number().min(0).nullable().optional(),
    billingNotes: z.string().max(2000).nullable().optional(),
    isActive: z.boolean().optional(),
  }),
});

// ── Segments ───────────────────────────────────────────────────
export const segmentRuleSchema = z.object({
  field: z.enum([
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
  op: z.enum(['eq', 'neq', 'gte', 'lte', 'in', 'contains']),
  value: z.union([z.string(), z.number(), z.boolean(), z.array(z.union([z.string(), z.number()]))]),
});

export const createSegmentSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().max(1000).nullable().optional(),
    rules: z.array(segmentRuleSchema).min(1, 'At least one segment rule is required'),
  }),
});

export const updateSegmentSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().max(1000).nullable().optional(),
    rules: z.array(segmentRuleSchema).min(1).optional(),
  }),
});

export const previewSegmentRulesSchema = z.object({
  body: z.object({
    rules: z.array(segmentRuleSchema),
    channel: commChannelEnum.optional(),
    respectConsent: z.boolean().optional(),
  }),
});

// ── Campaigns ──────────────────────────────────────────────────
export const createCampaignSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(150),
    type: campaignTypeEnum.optional(),
    channel: commChannelEnum.optional(),
    segmentId: z.number().int().positive().nullable().optional(),
    subject: z.string().max(255).nullable().optional(),
    content: z.string().min(1, 'Campaign content is required').max(10000),
    templateName: z.string().max(100).nullable().optional(),
    templateLanguage: z.string().max(10).nullable().optional(),
    scheduledAt: z.string().nullable().optional(),
    status: campaignStatusEnum.optional(),
  }),
});

export const updateCampaignSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    type: campaignTypeEnum.optional(),
    channel: commChannelEnum.optional(),
    segmentId: z.number().int().positive().nullable().optional(),
    subject: z.string().max(255).nullable().optional(),
    content: z.string().min(1).max(10000).optional(),
    templateName: z.string().max(100).nullable().optional(),
    templateLanguage: z.string().max(10).nullable().optional(),
    scheduledAt: z.string().nullable().optional(),
    status: campaignStatusEnum.optional(),
  }),
});

// ── Direct Communication ───────────────────────────────────────
export const sendCommunicationSchema = z.object({
  body: z.object({
    guestId: z.number().int().positive(),
    bookingId: z.number().int().positive().optional(),
    channel: commChannelEnum,
    category: z.string().max(50).optional(),
    template: z.string().max(100).optional(),
    subject: z.string().max(255).optional(),
    body: z.string().min(1, 'Message body is required').max(10000),
    respectConsent: z.boolean().optional(),
  }),
});

// ── Journey Steps ──────────────────────────────────────────────
export const updateJourneyStepSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().max(1000).nullable().optional(),
    channel: commChannelEnum.optional(),
    anchor: journeyAnchorEnum.optional(),
    offsetHours: z.number().int().min(-720).max(8760).optional(),
    subject: z.string().max(255).nullable().optional(),
    content: z.string().max(10000).nullable().optional(),
    templateName: z.string().max(100).nullable().optional(),
    templateLanguage: z.string().max(10).nullable().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
});

// ── Review Requests ────────────────────────────────────────────
export const createReviewRequestSchema = z.object({
  body: z.object({
    guestId: z.number().int().positive(),
    bookingId: z.number().int().positive().optional(),
    channel: commChannelEnum.optional(),
  }),
});

export const publicReviewTokenSchema = z.object({
  params: z.object({ token: z.string().min(6).max(100) }),
});

export const submitPublicReviewSchema = z.object({
  params: z.object({ token: z.string().min(6).max(100) }),
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(2000).optional(),
  }),
});
