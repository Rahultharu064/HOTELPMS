import { prisma } from '../config/database';
import { CampaignStatus, CampaignType, CommChannel, Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { crmService } from './crmService';
import { communicationService } from './communicationService';

export class CampaignService {
  async listCampaigns(filters: {
    status?: CampaignStatus;
    type?: CampaignType;
    channel?: CommChannel;
    page?: number;
    limit?: number;
  }) {
    const { status, type, channel, page = 1, limit = 20 } = filters;
    const where: Prisma.CampaignWhereInput = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (channel) where.channel = channel;

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          segment: { select: { id: true, name: true } },
          _count: { select: { communications: true } },
        },
      }),
      prisma.campaign.count({ where }),
    ]);

    return {
      campaigns,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getCampaign(id: number) {
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        segment: true,
        communications: {
          take: 50,
          orderBy: { sentAt: 'desc' },
          include: {
            guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          },
        },
      },
    });
    if (!campaign) throw new ApiError(HttpStatus.NOT_FOUND, 'Campaign not found');
    return campaign;
  }

  async createCampaign(
    data: {
      name: string;
      type?: CampaignType;
      channel?: CommChannel;
      segmentId?: number | null;
      subject?: string | null;
      content: string;
      templateName?: string | null;
      templateLanguage?: string | null;
      scheduledAt?: string | null;
      status?: CampaignStatus;
    },
    createdBy?: string
  ) {
    if (data.segmentId) {
      const seg = await prisma.guestSegment.findUnique({ where: { id: data.segmentId } });
      if (!seg) throw new ApiError(HttpStatus.NOT_FOUND, 'Guest segment not found');
    }

    const scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
    if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Invalid scheduledAt date');
    }

    const initialStatus: CampaignStatus =
      data.status && ['draft', 'scheduled'].includes(data.status)
        ? data.status
        : scheduledAt
        ? 'scheduled'
        : 'draft';

    return prisma.campaign.create({
      data: {
        name: data.name.trim(),
        type: data.type ?? 'promotional',
        channel: data.channel ?? 'email',
        segmentId: data.segmentId ?? null,
        subject: data.subject ?? null,
        content: data.content,
        templateName: data.templateName ?? null,
        templateLanguage: data.templateLanguage ?? null,
        status: initialStatus,
        scheduledAt,
        createdBy: createdBy ?? null,
      },
      include: { segment: { select: { id: true, name: true } } },
    });
  }

  async updateCampaign(
    id: number,
    data: {
      name?: string;
      type?: CampaignType;
      channel?: CommChannel;
      segmentId?: number | null;
      subject?: string | null;
      content?: string;
      templateName?: string | null;
      templateLanguage?: string | null;
      scheduledAt?: string | null;
      status?: CampaignStatus;
    }
  ) {
    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Campaign not found');
    if (['running', 'completed'].includes(existing.status)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, `Cannot edit a ${existing.status} campaign`);
    }

    if (data.segmentId) {
      const seg = await prisma.guestSegment.findUnique({ where: { id: data.segmentId } });
      if (!seg) throw new ApiError(HttpStatus.NOT_FOUND, 'Guest segment not found');
    }

    let scheduledAt: Date | null | undefined = undefined;
    if (data.scheduledAt !== undefined) {
      if (!data.scheduledAt) {
        scheduledAt = null;
      } else {
        scheduledAt = new Date(data.scheduledAt);
        if (Number.isNaN(scheduledAt.getTime())) {
          throw new ApiError(HttpStatus.BAD_REQUEST, 'Invalid scheduledAt date');
        }
      }
    }

    return prisma.campaign.update({
      where: { id },
      data: {
        name: data.name?.trim(),
        type: data.type,
        channel: data.channel,
        segmentId: data.segmentId,
        subject: data.subject,
        content: data.content,
        templateName: data.templateName,
        templateLanguage: data.templateLanguage,
        scheduledAt,
        status: data.status,
      },
      include: { segment: { select: { id: true, name: true } } },
    });
  }

  async deleteCampaign(id: number) {
    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, 'Campaign not found');
    if (existing.status === 'running') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Cannot delete a running campaign');
    }

    await prisma.campaign.delete({ where: { id } });
    return { message: 'Campaign deleted' };
  }

  async launchCampaign(id: number, sentBy?: string) {
    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) throw new ApiError(HttpStatus.NOT_FOUND, 'Campaign not found');
    if (campaign.status === 'running') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Campaign is already running');
    }
    if (campaign.status === 'cancelled') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Cancelled campaigns cannot be launched');
    }

    const recipients = await crmService.resolveSegmentGuests(campaign.segmentId);

    await prisma.campaign.update({
      where: { id },
      data: { status: 'running', recipientCount: recipients.length },
    });

    let sentCount = 0;
    let failedCount = 0;

    for (const guest of recipients) {
      const log = await communicationService.sendAndLog({
        guestId: guest.id,
        campaignId: campaign.id,
        channel: campaign.channel,
        category: campaign.type,
        template: campaign.templateName ?? undefined,
        subject: campaign.subject ?? campaign.name,
        body: campaign.content,
        sentBy: sentBy ?? campaign.createdBy ?? 'campaign',
        respectConsent: true,
      });

      if (log.status === 'sent') {
        sentCount += 1;
      } else if (log.status === 'failed') {
        failedCount += 1;
      }
    }

    return prisma.campaign.update({
      where: { id },
      data: {
        status: 'completed',
        recipientCount: recipients.length,
        sentCount,
        failedCount,
      },
      include: { segment: { select: { id: true, name: true } } },
    });
  }

  async processScheduledCampaigns() {
    const due = await prisma.campaign.findMany({
      where: {
        status: 'scheduled',
        scheduledAt: { lte: new Date() },
      },
    });

    const results = [];
    for (const c of due) {
      try {
        results.push(await this.launchCampaign(c.id, 'scheduler'));
      } catch (err) {
        console.error(`[CampaignScheduler] Failed campaign #${c.id}:`, err);
      }
    }
    return results;
  }
}

export const campaignService = new CampaignService();
