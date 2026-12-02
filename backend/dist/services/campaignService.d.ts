import { CampaignStatus, CampaignType, CommChannel, Prisma } from '@prisma/client';
export declare class CampaignService {
    listCampaigns(filters: {
        status?: CampaignStatus;
        type?: CampaignType;
        channel?: CommChannel;
        page?: number;
        limit?: number;
    }): Promise<{
        campaigns: ({
            _count: {
                communications: number;
            };
            segment: {
                id: number;
                name: string;
            } | null;
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            status: import(".prisma/client").$Enums.CampaignStatus;
            type: import(".prisma/client").$Enums.CampaignType;
            subject: string | null;
            channel: import(".prisma/client").$Enums.CommChannel;
            segmentId: number | null;
            content: string;
            templateName: string | null;
            templateLanguage: string | null;
            scheduledAt: Date | null;
            recipientCount: number;
            sentCount: number;
            failedCount: number;
            createdBy: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getCampaign(id: number): Promise<{
        communications: ({
            guest: {
                id: number;
                email: string;
                phone: string | null;
                firstName: string;
                lastName: string;
            } | null;
        } & {
            id: number;
            createdAt: Date;
            status: import(".prisma/client").$Enums.CommStatus;
            body: string | null;
            guestId: number | null;
            bookingId: number | null;
            category: string | null;
            subject: string | null;
            campaignId: number | null;
            channel: import(".prisma/client").$Enums.CommChannel;
            direction: import(".prisma/client").$Enums.CommDirection;
            template: string | null;
            journeyStage: string | null;
            providerRef: string | null;
            errorMessage: string | null;
            sentBy: string | null;
            sentAt: Date;
        })[];
        segment: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            rules: Prisma.JsonValue;
            isSystem: boolean;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        type: import(".prisma/client").$Enums.CampaignType;
        subject: string | null;
        channel: import(".prisma/client").$Enums.CommChannel;
        segmentId: number | null;
        content: string;
        templateName: string | null;
        templateLanguage: string | null;
        scheduledAt: Date | null;
        recipientCount: number;
        sentCount: number;
        failedCount: number;
        createdBy: string | null;
    }>;
    createCampaign(data: {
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
    }, createdBy?: string): Promise<{
        segment: {
            id: number;
            name: string;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        type: import(".prisma/client").$Enums.CampaignType;
        subject: string | null;
        channel: import(".prisma/client").$Enums.CommChannel;
        segmentId: number | null;
        content: string;
        templateName: string | null;
        templateLanguage: string | null;
        scheduledAt: Date | null;
        recipientCount: number;
        sentCount: number;
        failedCount: number;
        createdBy: string | null;
    }>;
    updateCampaign(id: number, data: {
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
    }): Promise<{
        segment: {
            id: number;
            name: string;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        type: import(".prisma/client").$Enums.CampaignType;
        subject: string | null;
        channel: import(".prisma/client").$Enums.CommChannel;
        segmentId: number | null;
        content: string;
        templateName: string | null;
        templateLanguage: string | null;
        scheduledAt: Date | null;
        recipientCount: number;
        sentCount: number;
        failedCount: number;
        createdBy: string | null;
    }>;
    deleteCampaign(id: number): Promise<{
        message: string;
    }>;
    launchCampaign(id: number, sentBy?: string): Promise<{
        segment: {
            id: number;
            name: string;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        type: import(".prisma/client").$Enums.CampaignType;
        subject: string | null;
        channel: import(".prisma/client").$Enums.CommChannel;
        segmentId: number | null;
        content: string;
        templateName: string | null;
        templateLanguage: string | null;
        scheduledAt: Date | null;
        recipientCount: number;
        sentCount: number;
        failedCount: number;
        createdBy: string | null;
    }>;
    processScheduledCampaigns(): Promise<({
        segment: {
            id: number;
            name: string;
        } | null;
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        type: import(".prisma/client").$Enums.CampaignType;
        subject: string | null;
        channel: import(".prisma/client").$Enums.CommChannel;
        segmentId: number | null;
        content: string;
        templateName: string | null;
        templateLanguage: string | null;
        scheduledAt: Date | null;
        recipientCount: number;
        sentCount: number;
        failedCount: number;
        createdBy: string | null;
    })[]>;
}
export declare const campaignService: CampaignService;
//# sourceMappingURL=campaignService.d.ts.map