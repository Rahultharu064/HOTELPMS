import crypto from 'node:crypto';
import { prisma } from '../config/database';
import { CommChannel, JourneyAnchor, Prisma, ReviewRequestStatus } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { config } from '../config';
import { communicationService, TemplateContext } from './communicationService';

const formatDate = (d: Date | string | null | undefined): string => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export class JourneyService {
  async listJourneySteps() {
    return prisma.journeyStep.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async updateJourneyStep(
    id: number,
    data: {
      name?: string;
      description?: string | null;
      channel?: CommChannel;
      anchor?: JourneyAnchor;
      offsetHours?: number;
      subject?: string | null;
      content?: string | null;
      templateName?: string | null;
      templateLanguage?: string | null;
      isActive?: boolean;
      sortOrder?: number;
    }
  ) {
    const existing = await prisma.journeyStep.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Journey step not found');

    return prisma.journeyStep.update({
      where: { id },
      data: {
        name: data.name?.trim(),
        description: data.description,
        channel: data.channel,
        anchor: data.anchor,
        offsetHours: data.offsetHours,
        subject: data.subject,
        content: data.content,
        templateName: data.templateName,
        templateLanguage: data.templateLanguage,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });
  }

  /**
   * Triggers a specific journey step for a booking (idempotent per bookingId + stageKey).
   */
  async triggerBookingStage(
    bookingId: number,
    stageKey: string,
    options?: { alreadySentExternal?: boolean }
  ) {
    const step = await prisma.journeyStep.findUnique({ where: { key: stageKey } });
    if (!step || !step.isActive) return null;

    const existing = await prisma.communicationLog.findUnique({
      where: {
        bookingId_journeyStage: {
          bookingId,
          journeyStage: step.key,
        },
      },
    });
    if (existing) return existing;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        guest: true,
        room: { include: { roomType: true } },
      },
    });
    if (!booking || !booking.guest) return null;

    let reviewUrl = '';
    if (stageKey === 'after_checkout') {
      const req = await this.ensureReviewRequestForBooking(
        booking.guestId,
        booking.id,
        step.channel
      );
      reviewUrl = `${config.frontendUrl}/review-request/${req.token}`;
    }

    const context: TemplateContext = {
      guestName: `${booking.guest.firstName} ${booking.guest.lastName}`.trim(),
      firstName: booking.guest.firstName,
      lastName: booking.guest.lastName,
      bookingNumber: booking.bookingNumber,
      checkIn: formatDate(booking.checkIn),
      checkOut: formatDate(booking.checkOut),
      roomName: booking.room?.roomType?.name || booking.room?.roomNumber || '',
      hotelName: 'Itahari Namuna Hotel',
      reviewUrl,
    };

    if (options?.alreadySentExternal) {
      return communicationService.recordSentEvent({
        guestId: booking.guestId,
        bookingId: booking.id,
        channel: step.channel,
        category: 'journey',
        template: step.templateName ?? step.key,
        subject: step.subject ?? step.name,
        body: step.content ?? undefined,
        journeyStage: step.key,
        sentBy: 'journey',
      });
    }

    const bodyBase = step.content || `Hello {{guestName}}, regarding booking {{bookingNumber}}.`;
    const body =
      stageKey === 'after_checkout' && reviewUrl && !bodyBase.includes('{{reviewUrl}}')
        ? `${bodyBase}\n\nShare your feedback here: ${reviewUrl}`
        : bodyBase;

    return communicationService.sendAndLog({
      guestId: booking.guestId,
      bookingId: booking.id,
      channel: step.channel,
      category: 'journey',
      template: step.templateName ?? step.key,
      subject: step.subject ?? step.name,
      body,
      journeyStage: step.key,
      sentBy: 'journey',
      respectConsent: stageKey === 'return_guest',
      context,
    });
  }

  /**
   * Sweeps active scheduled journey steps against recent bookings and dispatches
   * any step whose trigger time (anchor + offsetHours) has arrived within the last 48 hours.
   */
  async processDueJourneySteps() {
    const steps = await prisma.journeyStep.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    if (steps.length === 0) return { processed: 0, sent: 0 };

    const now = new Date();
    const lookbackCutoff = new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000);
    const maxLatenessMs = 48 * 60 * 60 * 1000;

    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: ['confirmed', 'checked_in', 'checked_out'] },
        updatedAt: { gte: lookbackCutoff },
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        checkIn: true,
        checkOut: true,
        guestId: true,
      },
    });

    const existingLogs = await prisma.communicationLog.findMany({
      where: {
        bookingId: { in: bookings.map((b) => b.id) },
        journeyStage: { not: null },
      },
      select: { bookingId: true, journeyStage: true },
    });

    const sentSet = new Set(
      existingLogs.map((l) => `${l.bookingId}:${l.journeyStage}`)
    );

    let processed = 0;
    let sent = 0;

    for (const booking of bookings) {
      for (const step of steps) {
        if (sentSet.has(`${booking.id}:${step.key}`)) continue;

        let anchorDate: Date | null = null;
        if (step.anchor === 'booking_confirmed') {
          anchorDate = booking.createdAt;
        } else if (step.anchor === 'checkin') {
          if (booking.status === 'cancelled') continue;
          anchorDate = booking.checkIn;
        } else if (step.anchor === 'checkout') {
          if (booking.status === 'cancelled') continue;
          if (step.key === 'after_checkout' && booking.status !== 'checked_out') continue;
          if (step.key === 'return_guest' && booking.status !== 'checked_out') continue;
          anchorDate = booking.checkOut;
        }

        if (!anchorDate) continue;

        const dueAtMs = anchorDate.getTime() + step.offsetHours * 3600 * 1000;
        const elapsedMs = now.getTime() - dueAtMs;

        if (elapsedMs >= 0 && elapsedMs <= maxLatenessMs) {
          processed += 1;
          try {
            const log = await this.triggerBookingStage(booking.id, step.key);
            if (log?.status === 'sent') sent += 1;
            sentSet.add(`${booking.id}:${step.key}`);
          } catch (err) {
            console.error(`[JourneyRunner] Failed booking #${booking.id} step ${step.key}:`, err);
          }
        }
      }
    }

    return { processed, sent };
  }

  // ── Review Requests ───────────────────────────────────────────
  private async ensureReviewRequestForBooking(
    guestId: number,
    bookingId: number,
    channel: CommChannel = 'email'
  ) {
    const existing = await prisma.reviewRequest.findUnique({
      where: { bookingId },
    });
    if (existing) return existing;

    return prisma.reviewRequest.create({
      data: {
        guestId,
        bookingId,
        channel,
        status: 'sent',
        token: crypto.randomBytes(16).toString('hex'),
      },
    });
  }

  async listReviewRequests(filters: {
    status?: ReviewRequestStatus;
    page?: number;
    limit?: number;
  }) {
    const { status, page = 1, limit = 20 } = filters;
    const where: Prisma.ReviewRequestWhereInput = {};
    if (status) where.status = status;

    const [requests, total] = await Promise.all([
      prisma.reviewRequest.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { sentAt: 'desc' },
        include: {
          guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        },
      }),
      prisma.reviewRequest.count({ where }),
    ]);

    return {
      requests,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async createReviewRequest(
    data: { guestId: number; bookingId?: number; channel?: CommChannel },
    sentBy?: string
  ) {
    const guest = await prisma.guest.findUnique({ where: { id: data.guestId } });
    if (!guest) throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');

    let bookingNumber = '';
    if (data.bookingId) {
      const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
      if (!booking) throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
      if (booking.guestId !== data.guestId) {
        throw new ApiError(HttpStatus.BAD_REQUEST, 'Booking does not belong to this guest');
      }
      bookingNumber = booking.bookingNumber;

      const existing = await prisma.reviewRequest.findUnique({ where: { bookingId: data.bookingId } });
      if (existing) {
        throw new ApiError(HttpStatus.CONFLICT, 'A review request already exists for this booking');
      }
    }

    const channel = data.channel ?? 'email';
    const token = crypto.randomBytes(16).toString('hex');
    const reviewUrl = `${config.frontendUrl}/review-request/${token}`;

    const request = await prisma.reviewRequest.create({
      data: {
        guestId: data.guestId,
        bookingId: data.bookingId ?? null,
        channel,
        status: 'sent',
        token,
      },
      include: {
        guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
      },
    });

    await communicationService.sendAndLog({
      guestId: data.guestId,
      bookingId: data.bookingId ?? null,
      channel,
      category: 'review_request',
      subject: 'How was your stay at Itahari Namuna Hotel?',
      body: `Hi {{guestName}}, thank you for staying with us${
        bookingNumber ? ` (Booking ${bookingNumber})` : ''
      }. We would love your feedback — please take a moment to rate your stay here: {{reviewUrl}}`,
      sentBy: sentBy ?? 'staff',
      context: { bookingNumber, reviewUrl },
    });

    return { ...request, reviewUrl };
  }

  async getReviewRequestByToken(token: string) {
    const req = await prisma.reviewRequest.findUnique({
      where: { token },
      include: {
        guest: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!req) throw new ApiError(HttpStatus.NOT_FOUND, 'Review request not found');
    if (req.status === 'expired') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This review link has expired');
    }

    if (req.status === 'sent') {
      await prisma.reviewRequest.update({
        where: { id: req.id },
        data: { status: 'clicked' },
      });
    }

    let bookingInfo: { bookingNumber: string; roomName: string; checkIn: Date; checkOut: Date } | null = null;
    if (req.bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: req.bookingId },
        include: { room: { include: { roomType: true } } },
      });
      if (booking) {
        bookingInfo = {
          bookingNumber: booking.bookingNumber,
          roomName: booking.room?.roomType?.name || booking.room?.roomNumber || '',
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
        };
      }
    }

    return {
      id: req.id,
      status: req.status === 'sent' ? 'clicked' : req.status,
      rating: req.rating,
      respondedAt: req.respondedAt,
      guest: req.guest,
      booking: bookingInfo,
    };
  }

  async submitReviewByToken(token: string, data: { rating: number; comment?: string }) {
    const req = await prisma.reviewRequest.findUnique({ where: { token } });
    if (!req) throw new ApiError(HttpStatus.NOT_FOUND, 'Review request not found');
    if (req.status === 'completed') {
      throw new ApiError(HttpStatus.CONFLICT, 'You have already submitted feedback for this stay');
    }
    if (req.status === 'expired') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This review link has expired');
    }

    let roomTypeId: number | null = null;
    if (req.bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: req.bookingId },
        include: { room: true },
      });
      roomTypeId = booking?.room?.roomTypeId ?? null;
    }

    return prisma.$transaction(async (tx) => {
      if (req.bookingId) {
        const existingReview = await tx.review.findUnique({
          where: { bookingId: req.bookingId },
        });
        if (!existingReview) {
          await tx.review.create({
            data: {
              guestId: req.guestId,
              bookingId: req.bookingId,
              roomTypeId,
              rating: data.rating,
              comment: data.comment ?? null,
              isVerified: true,
              status: 'pending',
            },
          });
        }
      } else {
        await tx.review.create({
          data: {
            guestId: req.guestId,
            rating: data.rating,
            comment: data.comment ?? null,
            isVerified: true,
            status: 'pending',
          },
        });
      }

      return tx.reviewRequest.update({
        where: { id: req.id },
        data: {
          status: 'completed',
          rating: data.rating,
          respondedAt: new Date(),
        },
      });
    });
  }
}

export const journeyService = new JourneyService();
