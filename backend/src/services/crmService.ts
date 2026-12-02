import { prisma } from '../config/database';
import { CommChannel, Prisma, VipLevel } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';

export interface SegmentRule {
  field:
    | 'totalBookings'
    | 'totalSpent'
    | 'vipLevel'
    | 'isCorporate'
    | 'marketingOptIn'
    | 'whatsappOptIn'
    | 'country'
    | 'daysSinceLastStay'
    | 'tag';
  op: 'eq' | 'neq' | 'gte' | 'lte' | 'in' | 'contains';
  value: string | number | boolean | Array<string | number>;
}

const parseNullableDate = (val?: string | null): Date | null | undefined => {
  if (val === undefined) return undefined;
  if (val === null || val === '') return null;
  const date = new Date(val);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(HttpStatus.BAD_REQUEST, `Invalid date value: ${val}`);
  }
  return date;
};

const daysBetween = (a: Date, b: Date): number =>
  Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));

/**
 * Checks whether a calendar month/day falls within the next `windowDays` days (wrapping year-end).
 */
const isWithinUpcomingDays = (date: Date | null, windowDays = 30): boolean => {
  if (!date) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisYear = new Date(now.getFullYear(), date.getUTCMonth(), date.getUTCDate());
  const nextOccurrence =
    thisYear >= today
      ? thisYear
      : new Date(now.getFullYear() + 1, date.getUTCMonth(), date.getUTCDate());
  const diff = daysBetween(today, nextOccurrence);
  return diff >= 0 && diff <= windowDays;
};

export class CrmService {
  // ── Overview ──────────────────────────────────────────────────
  async getOverview() {
    const [
      totalGuests,
      vipGuests,
      corporateGuests,
      corporateProfiles,
      marketingOptInCount,
      whatsappOptInCount,
      activeCampaigns,
      sentMessagesCount,
      reviewStats,
      pendingReviewRequests,
      guestsWithDates,
      recentCommunications,
    ] = await Promise.all([
      prisma.guest.count(),
      prisma.guest.count({ where: { vipLevel: { not: 'none' } } }),
      prisma.guest.count({ where: { isCorporate: true } }),
      prisma.corporateProfile.count({ where: { isActive: true } }),
      prisma.guest.count({ where: { marketingOptIn: true } }),
      prisma.guest.count({ where: { whatsappOptIn: true } }),
      prisma.campaign.count({ where: { status: { in: ['scheduled', 'running'] } } }),
      prisma.communicationLog.count({ where: { status: 'sent' } }),
      prisma.reviewRequest.aggregate({
        where: { status: 'completed', rating: { not: null } },
        _avg: { rating: true },
        _count: true,
      }),
      prisma.reviewRequest.count({ where: { status: { in: ['sent', 'clicked'] } } }),
      prisma.guest.findMany({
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
      prisma.communicationLog.findMany({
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
        const items: Array<{
          guestId: number;
          guestName: string;
          email: string;
          vipLevel: VipLevel;
          type: 'birthday' | 'anniversary';
          date: Date;
        }> = [];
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
  async getGuest360(guestId: number) {
    const guest = await prisma.guest.findUnique({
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
      throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');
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

  async updateGuestCrm(
    guestId: number,
    data: {
      dateOfBirth?: string | null;
      anniversaryDate?: string | null;
      vipLevel?: VipLevel;
      isCorporate?: boolean;
      corporateId?: number | null;
      preferencesNote?: string | null;
      internalNotes?: string | null;
      marketingOptIn?: boolean;
      whatsappOptIn?: boolean;
      consentSource?: string | null;
    }
  ) {
    const existing = await prisma.guest.findUnique({ where: { id: guestId } });
    if (!existing) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');
    }

    if (data.corporateId !== undefined && data.corporateId !== null) {
      const corp = await prisma.corporateProfile.findUnique({ where: { id: data.corporateId } });
      if (!corp) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Corporate profile not found');
      }
    }

    const consentChanged =
      (data.marketingOptIn !== undefined && data.marketingOptIn !== existing.marketingOptIn) ||
      (data.whatsappOptIn !== undefined && data.whatsappOptIn !== existing.whatsappOptIn);

    return prisma.guest.update({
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
  async addPreference(guestId: number, data: { category: string; value: string; notes?: string | null }) {
    const guest = await prisma.guest.findUnique({ where: { id: guestId } });
    if (!guest) throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');

    return prisma.guestPreference.create({
      data: {
        guestId,
        category: data.category.trim(),
        value: data.value.trim(),
        notes: data.notes ?? null,
      },
    });
  }

  async updatePreference(
    guestId: number,
    prefId: number,
    data: { category?: string; value?: string; notes?: string | null }
  ) {
    const pref = await prisma.guestPreference.findFirst({ where: { id: prefId, guestId } });
    if (!pref) throw new ApiError(HttpStatus.NOT_FOUND, 'Preference not found');

    return prisma.guestPreference.update({
      where: { id: prefId },
      data: {
        category: data.category?.trim(),
        value: data.value?.trim(),
        notes: data.notes,
      },
    });
  }

  async deletePreference(guestId: number, prefId: number) {
    const pref = await prisma.guestPreference.findFirst({ where: { id: prefId, guestId } });
    if (!pref) throw new ApiError(HttpStatus.NOT_FOUND, 'Preference not found');

    await prisma.guestPreference.delete({ where: { id: prefId } });
    return { message: 'Preference removed' };
  }

  // ── Tags ──────────────────────────────────────────────────────
  async addTag(guestId: number, tag: string) {
    const guest = await prisma.guest.findUnique({ where: { id: guestId } });
    if (!guest) throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');

    const normalized = tag.trim().toLowerCase();
    if (!normalized) throw new ApiError(HttpStatus.BAD_REQUEST, 'Tag cannot be empty');

    return prisma.guestTag.upsert({
      where: { guestId_tag: { guestId, tag: normalized } },
      create: { guestId, tag: normalized },
      update: {},
    });
  }

  async removeTag(guestId: number, tag: string) {
    const normalized = decodeURIComponent(tag).trim().toLowerCase();
    const existing = await prisma.guestTag.findUnique({
      where: { guestId_tag: { guestId, tag: normalized } },
    });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Tag not found on guest');

    await prisma.guestTag.delete({ where: { id: existing.id } });
    return { message: 'Tag removed' };
  }

  // ── Corporate Profiles ────────────────────────────────────────
  async listCorporates(filters: { search?: string; isActive?: boolean; page?: number; limit?: number }) {
    const { search, isActive, page = 1, limit = 20 } = filters;
    const where: Prisma.CorporateProfileWhereInput = {};
    if (isActive !== undefined) where.isActive = isActive;
    if (search) {
      where.OR = [
        { companyName: { contains: search } },
        { contactPerson: { contains: search } },
        { email: { contains: search } },
        { taxId: { contains: search } },
      ];
    }

    const [corporates, total] = await Promise.all([
      prisma.corporateProfile.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { companyName: 'asc' },
        include: {
          _count: { select: { guests: true } },
        },
      }),
      prisma.corporateProfile.count({ where }),
    ]);

    return {
      corporates,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getCorporate(id: number) {
    const corp = await prisma.corporateProfile.findUnique({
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
    if (!corp) throw new ApiError(HttpStatus.NOT_FOUND, 'Corporate profile not found');
    return corp;
  }

  async createCorporate(data: {
    companyName: string;
    contactPerson?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    taxId?: string | null;
    negotiatedRate?: number | null;
    billingNotes?: string | null;
    isActive?: boolean;
  }) {
    const existing = await prisma.corporateProfile.findUnique({
      where: { companyName: data.companyName.trim() },
    });
    if (existing) throw new ApiError(HttpStatus.CONFLICT, 'Company name already exists');

    return prisma.corporateProfile.create({
      data: {
        companyName: data.companyName.trim(),
        contactPerson: data.contactPerson ?? null,
        email: data.email || null,
        phone: data.phone ?? null,
        address: data.address ?? null,
        taxId: data.taxId ?? null,
        negotiatedRate: data.negotiatedRate != null ? new Prisma.Decimal(data.negotiatedRate) : null,
        billingNotes: data.billingNotes ?? null,
        isActive: data.isActive ?? true,
      },
      include: { _count: { select: { guests: true } } },
    });
  }

  async updateCorporate(
    id: number,
    data: {
      companyName?: string;
      contactPerson?: string | null;
      email?: string | null;
      phone?: string | null;
      address?: string | null;
      taxId?: string | null;
      negotiatedRate?: number | null;
      billingNotes?: string | null;
      isActive?: boolean;
    }
  ) {
    const existing = await prisma.corporateProfile.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Corporate profile not found');

    if (data.companyName && data.companyName.trim() !== existing.companyName) {
      const clash = await prisma.corporateProfile.findUnique({
        where: { companyName: data.companyName.trim() },
      });
      if (clash) throw new ApiError(HttpStatus.CONFLICT, 'Company name already exists');
    }

    return prisma.corporateProfile.update({
      where: { id },
      data: {
        companyName: data.companyName?.trim(),
        contactPerson: data.contactPerson,
        email: data.email === '' ? null : data.email,
        phone: data.phone,
        address: data.address,
        taxId: data.taxId,
        negotiatedRate:
          data.negotiatedRate === undefined
            ? undefined
            : data.negotiatedRate === null
            ? null
            : new Prisma.Decimal(data.negotiatedRate),
        billingNotes: data.billingNotes,
        isActive: data.isActive,
      },
      include: { _count: { select: { guests: true } } },
    });
  }

  async deleteCorporate(id: number) {
    const existing = await prisma.corporateProfile.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Corporate profile not found');

    await prisma.corporateProfile.delete({ where: { id } });
    return { message: 'Corporate profile deleted' };
  }

  // ── Segments & Rule Evaluation ────────────────────────────────
  async listSegments() {
    const segments = await prisma.guestSegment.findMany({
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { campaigns: true } } },
    });

    const guests = await this.loadGuestsForEvaluation();

    return segments.map((seg) => {
      const rules = Array.isArray(seg.rules) ? (seg.rules as unknown as SegmentRule[]) : [];
      const matched = this.filterGuestsByRules(guests, rules);
      return {
        ...seg,
        matchedCount: matched.length,
      };
    });
  }

  async createSegment(data: { name: string; description?: string | null; rules: SegmentRule[] }) {
    const existing = await prisma.guestSegment.findUnique({ where: { name: data.name.trim() } });
    if (existing) throw new ApiError(HttpStatus.CONFLICT, 'Segment name already exists');

    return prisma.guestSegment.create({
      data: {
        name: data.name.trim(),
        description: data.description ?? null,
        rules: data.rules as unknown as Prisma.InputJsonValue,
        isSystem: false,
      },
    });
  }

  async updateSegment(
    id: number,
    data: { name?: string; description?: string | null; rules?: SegmentRule[] }
  ) {
    const existing = await prisma.guestSegment.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Segment not found');

    if (data.name && data.name.trim() !== existing.name) {
      const clash = await prisma.guestSegment.findUnique({ where: { name: data.name.trim() } });
      if (clash) throw new ApiError(HttpStatus.CONFLICT, 'Segment name already exists');
    }

    return prisma.guestSegment.update({
      where: { id },
      data: {
        name: data.name?.trim(),
        description: data.description,
        rules: data.rules ? (data.rules as unknown as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  async deleteSegment(id: number) {
    const existing = await prisma.guestSegment.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Segment not found');
    if (existing.isSystem) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'System segments cannot be deleted');
    }

    await prisma.guestSegment.delete({ where: { id } });
    return { message: 'Segment deleted' };
  }

  async previewSegment(
    rules: SegmentRule[],
    options?: { channel?: CommChannel; respectConsent?: boolean }
  ) {
    const guests = await this.loadGuestsForEvaluation();
    let matched = this.filterGuestsByRules(guests, rules);

    if (options?.respectConsent && options.channel) {
      matched = matched.filter((g) => {
        if (options.channel === 'email') return g.marketingOptIn && Boolean(g.email);
        if (options.channel === 'whatsapp') return g.whatsappOptIn && Boolean(g.phone);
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

  async previewSegmentById(
    id: number,
    options?: { channel?: CommChannel; respectConsent?: boolean }
  ) {
    const segment = await prisma.guestSegment.findUnique({ where: { id } });
    if (!segment) throw new ApiError(HttpStatus.NOT_FOUND, 'Segment not found');
    const rules = Array.isArray(segment.rules) ? (segment.rules as unknown as SegmentRule[]) : [];
    const preview = await this.previewSegment(rules, options);
    return { segment, ...preview };
  }

  async resolveSegmentGuests(segmentId: number | null | undefined) {
    const guests = await this.loadGuestsForEvaluation();
    if (!segmentId) return guests;
    const segment = await prisma.guestSegment.findUnique({ where: { id: segmentId } });
    if (!segment) throw new ApiError(HttpStatus.NOT_FOUND, 'Segment not found');
    const rules = Array.isArray(segment.rules) ? (segment.rules as unknown as SegmentRule[]) : [];
    return this.filterGuestsByRules(guests, rules);
  }

  private async loadGuestsForEvaluation() {
    const now = new Date();
    const rawGuests = await prisma.guest.findMany({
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

  private filterGuestsByRules<
    T extends {
      totalBookings: number;
      totalSpent: Prisma.Decimal | number;
      vipLevel: VipLevel;
      isCorporate: boolean;
      marketingOptIn: boolean;
      whatsappOptIn: boolean;
      country: string | null;
      daysSinceLastStay: number | null;
      tagNames: string[];
    }
  >(guests: T[], rules: SegmentRule[]): T[] {
    if (!rules || rules.length === 0) return guests;

    return guests.filter((guest) =>
      rules.every((rule) => {
        if (rule.field === 'tag') {
          const target = String(rule.value).toLowerCase();
          if (rule.op === 'neq') return !guest.tagNames.includes(target);
          if (rule.op === 'in' && Array.isArray(rule.value)) {
            const set = rule.value.map((v) => String(v).toLowerCase());
            return guest.tagNames.some((t) => set.includes(t));
          }
          return guest.tagNames.includes(target);
        }

        let actual: any;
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

        if (actual === null || actual === undefined) return false;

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
            return (
              Array.isArray(rule.value) &&
              rule.value.map((v) => String(v).toLowerCase()).includes(String(actual).toLowerCase())
            );
          case 'contains':
            return String(actual).toLowerCase().includes(String(rule.value).toLowerCase());
          default:
            return false;
        }
      })
    );
  }
}

export const crmService = new CrmService();
