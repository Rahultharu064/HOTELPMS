"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.communicationService = exports.CommunicationService = exports.interpolateTemplate = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const mail_1 = require("../utils/mail");
const whatsappService_1 = require("./whatsappService");
const escapeHtml = (input) => input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const interpolateTemplate = (text, ctx) => {
    const map = {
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
    return text.replace(/\{\{(\w+)\}\}/g, (_, key) => map[key] ?? '');
};
exports.interpolateTemplate = interpolateTemplate;
const wrapEmailHtml = (subject, body) => {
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
class CommunicationService {
    /**
     * Dispatches a message over email / whatsapp / sms (or skips gracefully if
     * guest opted out or provider is unconfigured) and persists a CommunicationLog.
     * For journey sends (bookingId + journeyStage), duplicate attempts are skipped idempotently.
     */
    async sendAndLog(input) {
        if (input.bookingId && input.journeyStage) {
            const existing = await database_1.prisma.communicationLog.findUnique({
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
            ? await database_1.prisma.guest.findUnique({ where: { id: input.guestId } })
            : null;
        if (input.guestId && !guest) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest not found');
        }
        const ctx = {
            guestName: guest ? `${guest.firstName} ${guest.lastName}`.trim() : 'Guest',
            firstName: guest?.firstName || 'Guest',
            lastName: guest?.lastName || '',
            hotelName: 'Itahari Namuna Hotel',
            ...input.context,
        };
        const resolvedSubject = input.subject ? (0, exports.interpolateTemplate)(input.subject, ctx) : undefined;
        const resolvedBody = (0, exports.interpolateTemplate)(input.body, ctx);
        let status = 'sent';
        let errorMessage = null;
        let providerRef = null;
        // Respect marketing opt-in when requested (campaigns / promotional sends)
        if (input.respectConsent && guest) {
            if (input.channel === 'email' && !guest.marketingOptIn) {
                status = 'skipped';
                errorMessage = 'Guest opted out of email marketing';
            }
            else if (input.channel === 'whatsapp' && !guest.whatsappOptIn) {
                status = 'skipped';
                errorMessage = 'Guest opted out of WhatsApp messages';
            }
            else if (input.channel === 'sms' && !guest.marketingOptIn) {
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
                }
                else if (!(0, mail_1.isEmailConfigured)()) {
                    status = 'skipped';
                    errorMessage = 'SMTP email service not configured';
                }
                else {
                    const subjectLine = resolvedSubject || 'Message from Itahari Namuna Hotel';
                    const ok = await (0, mail_1.sendEmail)(toEmail, subjectLine, wrapEmailHtml(subjectLine, resolvedBody));
                    if (!ok) {
                        status = 'failed';
                        errorMessage = 'SMTP delivery failed';
                    }
                    else {
                        providerRef = `smtp:${Date.now()}`;
                    }
                }
            }
            else if (input.channel === 'whatsapp') {
                const phone = guest?.phone;
                if (!phone) {
                    status = 'failed';
                    errorMessage = 'Guest has no phone number';
                }
                else if (!(0, whatsappService_1.isWhatsAppConfigured)()) {
                    status = 'skipped';
                    errorMessage = 'WhatsApp provider disabled or not configured';
                }
                else {
                    const ok = await (0, whatsappService_1.sendWhatsAppMessage)(phone, resolvedBody);
                    if (!ok) {
                        status = 'failed';
                        errorMessage = 'WhatsApp delivery failed';
                    }
                    else {
                        providerRef = `wa:${Date.now()}`;
                    }
                }
            }
            else {
                // SMS channel: no SMS gateway configured in project yet; record gracefully
                status = 'skipped';
                errorMessage = 'SMS provider not configured';
            }
        }
        try {
            return await database_1.prisma.communicationLog.create({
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
        }
        catch (err) {
            // Handle concurrent duplicate journeyStage send gracefully
            if (err?.code === 'P2002' && input.bookingId && input.journeyStage) {
                const existing = await database_1.prisma.communicationLog.findUnique({
                    where: {
                        bookingId_journeyStage: {
                            bookingId: input.bookingId,
                            journeyStage: input.journeyStage,
                        },
                    },
                });
                if (existing)
                    return existing;
            }
            throw err;
        }
    }
    /**
     * Records a message that was already sent directly by an existing helper
     * (e.g. booking confirmation email) so the CRM timeline + journey deduplication stay accurate.
     */
    async recordSentEvent(input) {
        if (input.bookingId && input.journeyStage) {
            const existing = await database_1.prisma.communicationLog.findUnique({
                where: {
                    bookingId_journeyStage: {
                        bookingId: input.bookingId,
                        journeyStage: input.journeyStage,
                    },
                },
            });
            if (existing)
                return existing;
        }
        return database_1.prisma.communicationLog.create({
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
    async listCommunications(filters) {
        const { guestId, bookingId, campaignId, channel, status, page = 1, limit = 25 } = filters;
        const where = {};
        if (guestId)
            where.guestId = guestId;
        if (bookingId)
            where.bookingId = bookingId;
        if (campaignId)
            where.campaignId = campaignId;
        if (channel)
            where.channel = channel;
        if (status)
            where.status = status;
        const [logs, total] = await Promise.all([
            database_1.prisma.communicationLog.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { sentAt: 'desc' },
                include: {
                    guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
                    campaign: { select: { id: true, name: true } },
                },
            }),
            database_1.prisma.communicationLog.count({ where }),
        ]);
        return {
            logs,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
}
exports.CommunicationService = CommunicationService;
exports.communicationService = new CommunicationService();
//# sourceMappingURL=communicationService.js.map