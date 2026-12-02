"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.campaignService = exports.CampaignService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const crmService_1 = require("./crmService");
const communicationService_1 = require("./communicationService");
class CampaignService {
    async listCampaigns(filters) {
        const { status, type, channel, page = 1, limit = 20 } = filters;
        const where = {};
        if (status)
            where.status = status;
        if (type)
            where.type = type;
        if (channel)
            where.channel = channel;
        const [campaigns, total] = await Promise.all([
            database_1.prisma.campaign.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    segment: { select: { id: true, name: true } },
                    _count: { select: { communications: true } },
                },
            }),
            database_1.prisma.campaign.count({ where }),
        ]);
        return {
            campaigns,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
    async getCampaign(id) {
        const campaign = await database_1.prisma.campaign.findUnique({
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
        if (!campaign)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Campaign not found');
        return campaign;
    }
    async createCampaign(data, createdBy) {
        if (data.segmentId) {
            const seg = await database_1.prisma.guestSegment.findUnique({ where: { id: data.segmentId } });
            if (!seg)
                throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest segment not found');
        }
        const scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
        if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid scheduledAt date');
        }
        const initialStatus = data.status && ['draft', 'scheduled'].includes(data.status)
            ? data.status
            : scheduledAt
                ? 'scheduled'
                : 'draft';
        return database_1.prisma.campaign.create({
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
    async updateCampaign(id, data) {
        const existing = await database_1.prisma.campaign.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Campaign not found');
        if (['running', 'completed'].includes(existing.status)) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Cannot edit a ${existing.status} campaign`);
        }
        if (data.segmentId) {
            const seg = await database_1.prisma.guestSegment.findUnique({ where: { id: data.segmentId } });
            if (!seg)
                throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Guest segment not found');
        }
        let scheduledAt = undefined;
        if (data.scheduledAt !== undefined) {
            if (!data.scheduledAt) {
                scheduledAt = null;
            }
            else {
                scheduledAt = new Date(data.scheduledAt);
                if (Number.isNaN(scheduledAt.getTime())) {
                    throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid scheduledAt date');
                }
            }
        }
        return database_1.prisma.campaign.update({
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
    async deleteCampaign(id) {
        const existing = await database_1.prisma.campaign.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Campaign not found');
        if (existing.status === 'running') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Cannot delete a running campaign');
        }
        await database_1.prisma.campaign.delete({ where: { id } });
        return { message: 'Campaign deleted' };
    }
    async launchCampaign(id, sentBy) {
        const campaign = await database_1.prisma.campaign.findUnique({ where: { id } });
        if (!campaign)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Campaign not found');
        if (campaign.status === 'running') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Campaign is already running');
        }
        if (campaign.status === 'cancelled') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Cancelled campaigns cannot be launched');
        }
        const recipients = await crmService_1.crmService.resolveSegmentGuests(campaign.segmentId);
        await database_1.prisma.campaign.update({
            where: { id },
            data: { status: 'running', recipientCount: recipients.length },
        });
        let sentCount = 0;
        let failedCount = 0;
        for (const guest of recipients) {
            const log = await communicationService_1.communicationService.sendAndLog({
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
            }
            else if (log.status === 'failed') {
                failedCount += 1;
            }
        }
        return database_1.prisma.campaign.update({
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
        const due = await database_1.prisma.campaign.findMany({
            where: {
                status: 'scheduled',
                scheduledAt: { lte: new Date() },
            },
        });
        const results = [];
        for (const c of due) {
            try {
                results.push(await this.launchCampaign(c.id, 'scheduler'));
            }
            catch (err) {
                console.error(`[CampaignScheduler] Failed campaign #${c.id}:`, err);
            }
        }
        return results;
    }
}
exports.CampaignService = CampaignService;
exports.campaignService = new CampaignService();
//# sourceMappingURL=campaignService.js.map