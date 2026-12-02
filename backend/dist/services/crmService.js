"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crmService = exports.CrmService = void 0;
const database_1 = require("../config/database");
const client_1 = require("@prisma/client");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const parseNullableDate = (val) => {
    if (val === undefined)
        return undefined;
    if (val === null || val === '')
        return null;
    const date = new Date(val);
    if (Number.isNaN(date.getTime())) {
        throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Invalid date value: ${val}`);
    }
    return date;
};
const daysBetween = (a, b) => Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
/**
 * Checks whether a calendar month/day falls within the next `windowDays` days (wrapping year-end).
 */
const isWithinUpcomingDays = (date, windowDays = 30) => {
    if (!date)
        return false;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisYear = new Date(now.getFullYear(), date.getUTCMonth(), date.getUTCDate());
    const nextOccurrence = thisYear >= today
        ? thisYear
        : new Date(now.getFullYear() + 1, date.getUTCMonth(), date.getUTCDate());
    const diff = daysBetween(today, nextOccurrence);
    return diff >= 0 && diff <= windowDays;
};
class CrmService {
    // ── Overview ──────────────────────────────────────────────────
    async getOverview() {
        const [totalGuests, vipGuests, corporateGuests, corporateProfiles, marketingOptInCount, whatsappOptInCount, activeCampaigns, sentMessagesCount, reviewStats, pendingReviewRequests, guestsWithDates, recentCommunications,] = await Promise.all([
            database_1.prisma.guest.count(),
            database_1.prisma.guest.count({ where: { vipLevel: { not: 'none' } } }),
            database_1.prisma.guest.count({ where: { isCorporate: true } }),
            database_1.prisma.corporateProfile.count({ where: { isActive: true } }),
            database_1.prisma.guest.count({ where: { marketingOptIn: true } }),
            database_1.prisma.guest.count({ where: { whatsappOptIn: true } }),
            database_1.prisma.campaign.count({ where: { status: { in: ['scheduled', 'running'] } } }),
            database_1.prisma.communicationLog.count({ where: { status: 'sent' } }),
            database_1.prisma.reviewRequest.aggregate({
                where: { status: 'completed', rating: { not: null } },
                _avg: { rating: true },
                _count: true,
            }),
            database_1.prisma.reviewRequest.count({ where: { status: { in: ['sent', 'clicked'] } } }),
            database_1.prisma.guest.findMany({
                where: {
                    OR: [{ dateOfBirth: { not: null } }, { anniversaryDate: { not: null } }],
                },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    vipLevel: true,
                    dateOfBirth: true,
                    anniversaryDate: true,
                },
            }),
            database_1.prisma.communicationLog.findMany({
                take: 8,
                orderBy: { sentAt: 'desc' },
                include: {
                    guest: { select: { id: true, firstName: true, lastName: true, email: true } },
                    campaign: { select: { id: true, name: true } },
                },
            }),
        ]);
        const upcomingMilestones = guestsWithDates
            .flatMap((g) => {
            const items = [];
            if (isWithinUpcomingDays(g.dateOfBirth, 30) && g.dateOfBirth) {
                items.push({
                    guestId: g.id,
                    guestName: `${g.firstName} ${g.lastName}`.trim(),
                    email: g.email,
                    vipLevel: g.vipLevel,
                    type: 'birthday',
                    date: g.dateOfBirth,
                });
            }
            if (isWithinUpcomingDays(g.anniversaryDate, 30) && g.anniversaryDate) {
                items.push({
                    guestId: g.id,
                    guestName: `${g.firstName} ${g.lastName}`.trim(),
                    email: g.email,
                    vipLevel: g.vipLevel,
                    type: 'anniversary',
                    date: g.anniversaryDate,
                });
            }
            return items;
        })
            .slice(0, 12);
        return {
            kpis: {
                totalGuests,
                vipGuests,
                corporateGuests,
                corporateProfiles,
                marketingOptInCount,
                whatsappOptInCount,
                activeCampaigns,
                sentMessagesCount,
                completedReviewRequests: reviewStats._count,
                pendingReviewRequests,
                averageReviewRating: reviewStats._avg.rating ? Number(reviewStats._avg.rating.toFixed(2)) : 0,
            },
            upcomingMilestones,
            recentCommunications,
        };
    }
    // ── Guest 360 ─────────────────────────────────────────────────
    async getGuest360(guestId) {
        const guest = await database_1.prisma.guest.findUnique({
            where: { id: guestId },
            include: {
                corporateProfile: true,
                preferenceItems: { orderBy: { createdAt: 'desc' } },
                tags: { orderBy: { tag: 'asc' } },
                communications: {
                    orderBy: { sentAt: 'desc' },
                    take: 50,
                    include: { campaign: { select: { id: true, name: true } } },
                },
                reviewRequests: { orderBy: { sentAt: 'desc' } },
                reviews: {
                    orderBy: { createdAt: 'desc' },
                    include: { roomType: { select: { id: true, name: true } } },
                },
                bookings: {
                    orderBy: { createdAt: 'desc' },
                    include: {
                        room: { include: { roomType: true } },
                        payments: true,
                    },
                },
            },
        });
        if (!guest) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest not found');
        }
        const completedBookings = guest.bookings.filter((b) => b.status === 'checked_out');
        const lastVisit = completedBookings[0]?.checkOut ?? null;
        const daysSinceLastStay = lastVisit ? Math.max(0, daysBetween(lastVisit, new Date())) : null;
        return {
            ...guest,
            statistics: {
                totalSpent: Number(guest.totalSpent),
                totalBookings: guest.totalBookings,
                completedBookings: completedBookings.length,
                cancelledBookings: guest.bookings.filter((b) => b.status === 'cancelled').length,
                activeBookings: guest.bookings.filter((b) => ['confirmed', 'checked_in'].includes(b.status)).length,
                lastVisitDate: lastVisit,
                daysSinceLastStay,
            },
        };
    }
    async updateGuestCrm(guestId, data) {
        const existing = await database_1.prisma.guest.findUnique({ where: { id: guestId } });
        if (!existing) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest not found');
        }
        if (data.corporateId !== undefined && data.corporateId !== null) {
            const corp = await database_1.prisma.corporateProfile.findUnique({ where: { id: data.corporateId } });
            if (!corp) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Corporate profile not found');
            }
        }
        const consentChanged = (data.marketingOptIn !== undefined && data.marketingOptIn !== existing.marketingOptIn) ||
            (data.whatsappOptIn !== undefined && data.whatsappOptIn !== existing.whatsappOptIn);
        return database_1.prisma.guest.update({
            where: { id: guestId },
            data: {
                dateOfBirth: parseNullableDate(data.dateOfBirth),
                anniversaryDate: parseNullableDate(data.anniversaryDate),
                vipLevel: data.vipLevel,
                isCorporate: data.isCorporate ?? (data.corporateId ? true : undefined),
                corporateId: data.corporateId,
                preferencesNote: data.preferencesNote,
                internalNotes: data.internalNotes,
                marketingOptIn: data.marketingOptIn,
                whatsappOptIn: data.whatsappOptIn,
                consentSource: data.consentSource,
                consentUpdatedAt: consentChanged ? new Date() : undefined,
            },
            include: {
                corporateProfile: true,
                preferenceItems: { orderBy: { createdAt: 'desc' } },
                tags: { orderBy: { tag: 'asc' } },
            },
        });
    }
    // ── Preferences ───────────────────────────────────────────────
    async addPreference(guestId, data) {
        const guest = await database_1.prisma.guest.findUnique({ where: { id: guestId } });
        if (!guest)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest not found');
        return database_1.prisma.guestPreference.create({
            data: {
                guestId,
                category: data.category.trim(),
                value: data.value.trim(),
                notes: data.notes ?? null,
            },
        });
    }
    async updatePreference(guestId, prefId, data) {
        const pref = await database_1.prisma.guestPreference.findFirst({ where: { id: prefId, guestId } });
        if (!pref)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Preference not found');
        return database_1.prisma.guestPreference.update({
            where: { id: prefId },
            data: {
                category: data.category?.trim(),
                value: data.value?.trim(),
                notes: data.notes,
            },
        });
    }
    async deletePreference(guestId, prefId) {
        const pref = await database_1.prisma.guestPreference.findFirst({ where: { id: prefId, guestId } });
        if (!pref)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Preference not found');
        await database_1.prisma.guestPreference.delete({ where: { id: prefId } });
        return { message: 'Preference removed' };
    }
    // ── Tags ──────────────────────────────────────────────────────
    async addTag(guestId, tag) {
        const guest = await database_1.prisma.guest.findUnique({ where: { id: guestId } });
        if (!guest)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest not found');
        const normalized = tag.trim().toLowerCase();
        if (!normalized)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Tag cannot be empty');
        return database_1.prisma.guestTag.upsert({
            where: { guestId_tag: { guestId, tag: normalized } },
            create: { guestId, tag: normalized },
            update: {},
        });
    }
    async removeTag(guestId, tag) {
        const normalized = decodeURIComponent(tag).trim().toLowerCase();
        const existing = await database_1.prisma.guestTag.findUnique({
            where: { guestId_tag: { guestId, tag: normalized } },
        });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Tag not found on guest');
        await database_1.prisma.guestTag.delete({ where: { id: existing.id } });
        return { message: 'Tag removed' };
    }
    // ── Corporate Profiles ────────────────────────────────────────
    async listCorporates(filters) {
        const { search, isActive, page = 1, limit = 20 } = filters;
        const where = {};
        if (isActive !== undefined)
            where.isActive = isActive;
        if (search) {
            where.OR = [
                { companyName: { contains: search } },
                { contactPerson: { contains: search } },
                { email: { contains: search } },
                { taxId: { contains: search } },
            ];
        }
        const [corporates, total] = await Promise.all([
            database_1.prisma.corporateProfile.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { companyName: 'asc' },
                include: {
                    _count: { select: { guests: true } },
                },
            }),
            database_1.prisma.corporateProfile.count({ where }),
        ]);
        return {
            corporates,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
    async getCorporate(id) {
        const corp = await database_1.prisma.corporateProfile.findUnique({
            where: { id },
            include: {
                guests: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                        vipLevel: true,
                        totalBookings: true,
                        totalSpent: true,
                    },
                    orderBy: { totalSpent: 'desc' },
                },
            },
        });
        if (!corp)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Corporate profile not found');
        return corp;
    }
    async createCorporate(data) {
        const existing = await database_1.prisma.corporateProfile.findUnique({
            where: { companyName: data.companyName.trim() },
        });
        if (existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Company name already exists');
        return database_1.prisma.corporateProfile.create({
            data: {
                companyName: data.companyName.trim(),
                contactPerson: data.contactPerson ?? null,
                email: data.email || null,
                phone: data.phone ?? null,
                address: data.address ?? null,
                taxId: data.taxId ?? null,
                negotiatedRate: data.negotiatedRate != null ? new client_1.Prisma.Decimal(data.negotiatedRate) : null,
                billingNotes: data.billingNotes ?? null,
                isActive: data.isActive ?? true,
            },
            include: { _count: { select: { guests: true } } },
        });
    }
    async updateCorporate(id, data) {
        const existing = await database_1.prisma.corporateProfile.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Corporate profile not found');
        if (data.companyName && data.companyName.trim() !== existing.companyName) {
            const clash = await database_1.prisma.corporateProfile.findUnique({
                where: { companyName: data.companyName.trim() },
            });
            if (clash)
                throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Company name already exists');
        }
        return database_1.prisma.corporateProfile.update({
            where: { id },
            data: {
                companyName: data.companyName?.trim(),
                contactPerson: data.contactPerson,
                email: data.email === '' ? null : data.email,
                phone: data.phone,
                address: data.address,
                taxId: data.taxId,
                negotiatedRate: data.negotiatedRate === undefined
                    ? undefined
                    : data.negotiatedRate === null
                        ? null
                        : new client_1.Prisma.Decimal(data.negotiatedRate),
                billingNotes: data.billingNotes,
                isActive: data.isActive,
            },
            include: { _count: { select: { guests: true } } },
        });
    }
    async deleteCorporate(id) {
        const existing = await database_1.prisma.corporateProfile.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Corporate profile not found');
        await database_1.prisma.corporateProfile.delete({ where: { id } });
        return { message: 'Corporate profile deleted' };
    }
    // ── Segments & Rule Evaluation ────────────────────────────────
    async listSegments() {
        const segments = await database_1.prisma.guestSegment.findMany({
            orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
            include: { _count: { select: { campaigns: true } } },
        });
        const guests = await this.loadGuestsForEvaluation();
        return segments.map((seg) => {
            const rules = Array.isArray(seg.rules) ? seg.rules : [];
            const matched = this.filterGuestsByRules(guests, rules);
            return {
                ...seg,
                matchedCount: matched.length,
            };
        });
    }
    async createSegment(data) {
        const existing = await database_1.prisma.guestSegment.findUnique({ where: { name: data.name.trim() } });
        if (existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Segment name already exists');
        return database_1.prisma.guestSegment.create({
            data: {
                name: data.name.trim(),
                description: data.description ?? null,
                rules: data.rules,
                isSystem: false,
            },
        });
    }
    async updateSegment(id, data) {
        const existing = await database_1.prisma.guestSegment.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Segment not found');
        if (data.name && data.name.trim() !== existing.name) {
            const clash = await database_1.prisma.guestSegment.findUnique({ where: { name: data.name.trim() } });
            if (clash)
                throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Segment name already exists');
        }
        return database_1.prisma.guestSegment.update({
            where: { id },
            data: {
                name: data.name?.trim(),
                description: data.description,
                rules: data.rules ? data.rules : undefined,
            },
        });
    }
    async deleteSegment(id) {
        const existing = await database_1.prisma.guestSegment.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Segment not found');
        if (existing.isSystem) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'System segments cannot be deleted');
        }
        await database_1.prisma.guestSegment.delete({ where: { id } });
        return { message: 'Segment deleted' };
    }
    async previewSegment(rules, options) {
        const guests = await this.loadGuestsForEvaluation();
        let matched = this.filterGuestsByRules(guests, rules);
        if (options?.respectConsent && options.channel) {
            matched = matched.filter((g) => {
                if (options.channel === 'email')
                    return g.marketingOptIn && Boolean(g.email);
                if (options.channel === 'whatsapp')
                    return g.whatsappOptIn && Boolean(g.phone);
                return g.marketingOptIn && Boolean(g.phone);
            });
        }
        return {
            totalMatched: matched.length,
            guests: matched.slice(0, 50).map((g) => ({
                id: g.id,
                firstName: g.firstName,
                lastName: g.lastName,
                email: g.email,
                phone: g.phone,
                vipLevel: g.vipLevel,
                isCorporate: g.isCorporate,
                totalBookings: g.totalBookings,
                totalSpent: Number(g.totalSpent),
                marketingOptIn: g.marketingOptIn,
                whatsappOptIn: g.whatsappOptIn,
                daysSinceLastStay: g.daysSinceLastStay,
                tags: g.tagNames,
            })),
        };
    }
    async previewSegmentById(id, options) {
        const segment = await database_1.prisma.guestSegment.findUnique({ where: { id } });
        if (!segment)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Segment not found');
        const rules = Array.isArray(segment.rules) ? segment.rules : [];
        const preview = await this.previewSegment(rules, options);
        return { segment, ...preview };
    }
    async resolveSegmentGuests(segmentId) {
        const guests = await this.loadGuestsForEvaluation();
        if (!segmentId)
            return guests;
        const segment = await database_1.prisma.guestSegment.findUnique({ where: { id: segmentId } });
        if (!segment)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Segment not found');
        const rules = Array.isArray(segment.rules) ? segment.rules : [];
        return this.filterGuestsByRules(guests, rules);
    }
    async loadGuestsForEvaluation() {
        const now = new Date();
        const rawGuests = await database_1.prisma.guest.findMany({
            include: {
                tags: { select: { tag: true } },
                bookings: {
                    where: { status: 'checked_out' },
                    orderBy: { checkOut: 'desc' },
                    take: 1,
                    select: { checkOut: true },
                },
            },
            orderBy: { totalSpent: 'desc' },
        });
        return rawGuests.map((g) => {
            const lastCheckOut = g.bookings[0]?.checkOut ?? null;
            const daysSinceLastStay = lastCheckOut ? Math.max(0, daysBetween(lastCheckOut, now)) : null;
            return {
                ...g,
                daysSinceLastStay,
                tagNames: g.tags.map((t) => t.tag.toLowerCase()),
            };
        });
    }
    filterGuestsByRules(guests, rules) {
        if (!rules || rules.length === 0)
            return guests;
        return guests.filter((guest) => rules.every((rule) => {
            if (rule.field === 'tag') {
                const target = String(rule.value).toLowerCase();
                if (rule.op === 'neq')
                    return !guest.tagNames.includes(target);
                if (rule.op === 'in' && Array.isArray(rule.value)) {
                    const set = rule.value.map((v) => String(v).toLowerCase());
                    return guest.tagNames.some((t) => set.includes(t));
                }
                return guest.tagNames.includes(target);
            }
            let actual;
            switch (rule.field) {
                case 'totalBookings':
                    actual = guest.totalBookings;
                    break;
                case 'totalSpent':
                    actual = Number(guest.totalSpent);
                    break;
                case 'vipLevel':
                    actual = guest.vipLevel;
                    break;
                case 'isCorporate':
                    actual = guest.isCorporate;
                    break;
                case 'marketingOptIn':
                    actual = guest.marketingOptIn;
                    break;
                case 'whatsappOptIn':
                    actual = guest.whatsappOptIn;
                    break;
                case 'country':
                    actual = (guest.country ?? '').toLowerCase();
                    break;
                case 'daysSinceLastStay':
                    actual = guest.daysSinceLastStay;
                    break;
            }
            if (actual === null || actual === undefined)
                return false;
            switch (rule.op) {
                case 'eq':
                    return String(actual).toLowerCase() === String(rule.value).toLowerCase();
                case 'neq':
                    return String(actual).toLowerCase() !== String(rule.value).toLowerCase();
                case 'gte':
                    return Number(actual) >= Number(rule.value);
                case 'lte':
                    return Number(actual) <= Number(rule.value);
                case 'in':
                    return (Array.isArray(rule.value) &&
                        rule.value.map((v) => String(v).toLowerCase()).includes(String(actual).toLowerCase()));
                case 'contains':
                    return String(actual).toLowerCase().includes(String(rule.value).toLowerCase());
                default:
                    return false;
            }
        }));
    }
}
exports.CrmService = CrmService;
exports.crmService = new CrmService();
//# sourceMappingURL=crmService.js.map