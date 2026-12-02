import { CommChannel, CommDirection, CommStatus } from '@prisma/client';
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
export declare const interpolateTemplate: (text: string, ctx: TemplateContext) => string;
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
export declare class CommunicationService {
    /**
     * Dispatches a message over email / whatsapp / sms (or skips gracefully if
     * guest opted out or provider is unconfigured) and persists a CommunicationLog.
     * For journey sends (bookingId + journeyStage), duplicate attempts are skipped idempotently.
     */
    sendAndLog(input: SendMessageInput): Promise<{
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
    }>;
    /**
     * Records a message that was already sent directly by an existing helper
     * (e.g. booking confirmation email) so the CRM timeline + journey deduplication stay accurate.
     */
    recordSentEvent(input: {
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
    }): Promise<{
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
    }>;
    listCommunications(filters: {
        guestId?: number;
        bookingId?: number;
        campaignId?: number;
        channel?: CommChannel;
        status?: CommStatus;
        page?: number;
        limit?: number;
    }): Promise<{
        logs: ({
            guest: {
                id: number;
                email: string;
                phone: string | null;
                firstName: string;
                lastName: string;
            } | null;
            campaign: {
                id: number;
                name: string;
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
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
}
export declare const communicationService: CommunicationService;
//# sourceMappingURL=communicationService.d.ts.map