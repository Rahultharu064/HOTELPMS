import { prisma } from '../config/database';
import { CommChannel, CommDirection, CommStatus, Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { isEmailConfigured, sendEmail } from '../utils/mail';
import { isWhatsAppConfigured, sendWhatsAppMessage } from './whatsappService';

export interface TemplateContext {
  guestName?: string;
  firstName?: string;
  lastName?: string;
  bookingNumber?: string;
  checkIn?: string;
  checkOut?: string;
  roomName?: string;
  hotelName?: string;
  reviewUrl?: string;
}

const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const interpolateTemplate = (text: string, ctx: TemplateContext): string => {
  const map: Record<string, string> = {
    guestName: ctx.guestName ?? 'Guest',
    firstName: ctx.firstName ?? 'Guest',
    lastName: ctx.lastName ?? '',
    bookingNumber: ctx.bookingNumber ?? '',
    checkIn: ctx.checkIn ?? '',
    checkOut: ctx.checkOut ?? '',
    roomName: ctx.roomName ?? '',
    hotelName: ctx.hotelName ?? 'Itahari Namuna Hotel',
    reviewUrl: ctx.reviewUrl ?? '',
  };
  return text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => map[key] ?? '');
};

const wrapEmailHtml = (subject: string, body: string): string => {
  const paragraphs = escapeHtml(body)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin: 0 0 14px; line-height: 1.6; color: #334155;">${p.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background: #ffffff;">
      <div style="background: #14532D; padding: 24px 28px; color: #ffffff;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.85;">Itahari Namuna Hotel</p>
        <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">${escapeHtml(subject)}</h2>
      </div>
      <div style="padding: 28px;">
        ${paragraphs}
      </div>
      <div style="padding: 16px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
        &copy; ${new Date().getFullYear()} Itahari Namuna Hotel. All rights reserved.
      </div>
    </div>
  `;
};

export interface SendMessageInput {
  guestId?: number | null;
  bookingId?: number | null;
  campaignId?: number | null;
  channel: CommChannel;
  direction?: CommDirection;
  category?: string;
  template?: string;
  subject?: string;
  body: string;
  journeyStage?: string;
  sentBy?: string;
  respectConsent?: boolean;
  context?: TemplateContext;
}

export class CommunicationService {
  /**
   * Dispatches a message over email / whatsapp / sms (or skips gracefully if
   * guest opted out or provider is unconfigured) and persists a CommunicationLog.
   * For journey sends (bookingId + journeyStage), duplicate attempts are skipped idempotently.
   */
  async sendAndLog(input: SendMessageInput) {
    if (input.bookingId && input.journeyStage) {
      const existing = await prisma.communicationLog.findUnique({
        where: {
          bookingId_journeyStage: {
            bookingId: input.bookingId,
            journeyStage: input.journeyStage,
          },
        },
      });
      if (existing) {
        return existing;
      }
    }

    const guest = input.guestId
      ? await prisma.guest.findUnique({ where: { id: input.guestId } })
      : null;

    if (input.guestId && !guest) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');
    }

    const ctx: TemplateContext = {
      guestName: guest ? `${guest.firstName} ${guest.lastName}`.trim() : 'Guest',
      firstName: guest?.firstName || 'Guest',
      lastName: guest?.lastName || '',
      hotelName: 'Itahari Namuna Hotel',
      ...input.context,
    };

    const resolvedSubject = input.subject ? interpolateTemplate(input.subject, ctx) : undefined;
    const resolvedBody = interpolateTemplate(input.body, ctx);

    let status: CommStatus = 'sent';
    let errorMessage: string | null = null;
    let providerRef: string | null = null;

    // Respect marketing opt-in when requested (campaigns / promotional sends)
    if (input.respectConsent && guest) {
      if (input.channel === 'email' && !guest.marketingOptIn) {
        status = 'skipped';
        errorMessage = 'Guest opted out of email marketing';
      } else if (input.channel === 'whatsapp' && !guest.whatsappOptIn) {
        status = 'skipped';
        errorMessage = 'Guest opted out of WhatsApp messages';
      } else if (input.channel === 'sms' && !guest.marketingOptIn) {
        status = 'skipped';
        errorMessage = 'Guest opted out of marketing messages';
      }
    }

    if (status === 'sent') {
      if (input.channel === 'email') {
        const toEmail = guest?.email;
        if (!toEmail) {
          status = 'failed';
          errorMessage = 'Guest has no email address';
        } else if (!isEmailConfigured()) {
          status = 'skipped';
          errorMessage = 'SMTP email service not configured';
        } else {
          const subjectLine = resolvedSubject || 'Message from Itahari Namuna Hotel';
          const ok = await sendEmail(toEmail, subjectLine, wrapEmailHtml(subjectLine, resolvedBody));
          if (!ok) {
            status = 'failed';
            errorMessage = 'SMTP delivery failed';
          } else {
            providerRef = `smtp:${Date.now()}`;
          }
        }
      } else if (input.channel === 'whatsapp') {
        const phone = guest?.phone;
        if (!phone) {
          status = 'failed';
          errorMessage = 'Guest has no phone number';
        } else if (!isWhatsAppConfigured()) {
          status = 'skipped';
          errorMessage = 'WhatsApp provider disabled or not configured';
        } else {
          const ok = await sendWhatsAppMessage(phone, resolvedBody);
          if (!ok) {
            status = 'failed';
            errorMessage = 'WhatsApp delivery failed';
          } else {
            providerRef = `wa:${Date.now()}`;
          }
        }
      } else {
        // SMS channel: no SMS gateway configured in project yet; record gracefully
        status = 'skipped';
        errorMessage = 'SMS provider not configured';
      }
    }

    try {
      return await prisma.communicationLog.create({
        data: {
          guestId: input.guestId ?? null,
          bookingId: input.bookingId ?? null,
          campaignId: input.campaignId ?? null,
          channel: input.channel,
          direction: input.direction ?? 'outbound',
          category: input.category ?? null,
          template: input.template ?? null,
          subject: resolvedSubject ?? null,
          body: resolvedBody,
          status,
          journeyStage: input.journeyStage ?? null,
          providerRef,
          errorMessage,
          sentBy: input.sentBy ?? 'system',
          sentAt: new Date(),
        },
        include: {
          guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          campaign: { select: { id: true, name: true } },
        },
      });
    } catch (err: any) {
      // Handle concurrent duplicate journeyStage send gracefully
      if (err?.code === 'P2002' && input.bookingId && input.journeyStage) {
        const existing = await prisma.communicationLog.findUnique({
          where: {
            bookingId_journeyStage: {
              bookingId: input.bookingId,
              journeyStage: input.journeyStage,
            },
          },
        });
        if (existing) return existing;
      }
      throw err;
    }
  }

  /**
   * Records a message that was already sent directly by an existing helper
   * (e.g. booking confirmation email) so the CRM timeline + journey deduplication stay accurate.
   */
  async recordSentEvent(input: {
    guestId?: number | null;
    bookingId?: number | null;
    channel: CommChannel;
    category?: string;
    template?: string;
    subject?: string;
    body?: string;
    journeyStage?: string;
    status?: CommStatus;
    sentBy?: string;
  }) {
    if (input.bookingId && input.journeyStage) {
      const existing = await prisma.communicationLog.findUnique({
        where: {
          bookingId_journeyStage: {
            bookingId: input.bookingId,
            journeyStage: input.journeyStage,
          },
        },
      });
      if (existing) return existing;
    }

    return prisma.communicationLog.create({
      data: {
        guestId: input.guestId ?? null,
        bookingId: input.bookingId ?? null,
        channel: input.channel,
        direction: 'outbound',
        category: input.category ?? null,
        template: input.template ?? null,
        subject: input.subject ?? null,
        body: input.body ?? null,
        status: input.status ?? 'sent',
        journeyStage: input.journeyStage ?? null,
        sentBy: input.sentBy ?? 'system',
        sentAt: new Date(),
      },
    });
  }

  async listCommunications(filters: {
    guestId?: number;
    bookingId?: number;
    campaignId?: number;
    channel?: CommChannel;
    status?: CommStatus;
    page?: number;
    limit?: number;
  }) {
    const { guestId, bookingId, campaignId, channel, status, page = 1, limit = 25 } = filters;
    const where: Prisma.CommunicationLogWhereInput = {};
    if (guestId) where.guestId = guestId;
    if (bookingId) where.bookingId = bookingId;
    if (campaignId) where.campaignId = campaignId;
    if (channel) where.channel = channel;
    if (status) where.status = status;

    const [logs, total] = await Promise.all([
      prisma.communicationLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { sentAt: 'desc' },
        include: {
          guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          campaign: { select: { id: true, name: true } },
        },
      }),
      prisma.communicationLog.count({ where }),
    ]);

    return {
      logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

export const communicationService = new CommunicationService();
