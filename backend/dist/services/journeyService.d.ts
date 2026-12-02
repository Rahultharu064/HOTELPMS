import { CommChannel, JourneyAnchor, ReviewRequestStatus } from '@prisma/client';
export declare class JourneyService {
    listJourneySteps(): Promise<{
        anchor: import(".prisma/client").$Enums.JourneyAnchor;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        sortOrder: number;
        subject: string | null;
        isActive: boolean;
        channel: import(".prisma/client").$Enums.CommChannel;
        content: string | null;
        templateName: string | null;
        templateLanguage: string | null;
        key: string;
        offsetHours: number;
    }[]>;
    updateJourneyStep(id: number, data: {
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
    }): Promise<{
        anchor: import(".prisma/client").$Enums.JourneyAnchor;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        sortOrder: number;
        subject: string | null;
        isActive: boolean;
        channel: import(".prisma/client").$Enums.CommChannel;
        content: string | null;
        templateName: string | null;
        templateLanguage: string | null;
        key: string;
        offsetHours: number;
    }>;
    /**
     * Triggers a specific journey step for a booking (idempotent per bookingId + stageKey).
     */
    triggerBookingStage(bookingId: number, stageKey: string, options?: {
        alreadySentExternal?: boolean;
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
    } | null>;
    /**
     * Sweeps active scheduled journey steps against recent bookings and dispatches
     * any step whose trigger time (anchor + offsetHours) has arrived within the last 48 hours.
     */
    processDueJourneySteps(): Promise<{
        processed: number;
        sent: number;
    }>;
    private ensureReviewRequestForBooking;
    listReviewRequests(filters: {
        status?: ReviewRequestStatus;
        page?: number;
        limit?: number;
    }): Promise<{
        requests: ({
            guest: {
                id: number;
                email: string;
                phone: string | null;
                firstName: string;
                lastName: string;
            };
        } & {
            id: number;
            status: import(".prisma/client").$Enums.ReviewRequestStatus;
            guestId: number;
            bookingId: number | null;
            rating: number | null;
            token: string;
            channel: import(".prisma/client").$Enums.CommChannel;
            sentAt: Date;
            respondedAt: Date | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    createReviewRequest(data: {
        guestId: number;
        bookingId?: number;
        channel?: CommChannel;
    }, sentBy?: string): Promise<{
        reviewUrl: string;
        guest: {
            id: number;
            email: string;
            phone: string | null;
            firstName: string;
            lastName: string;
        };
        id: number;
        status: import(".prisma/client").$Enums.ReviewRequestStatus;
        guestId: number;
        bookingId: number | null;
        rating: number | null;
        token: string;
        channel: import(".prisma/client").$Enums.CommChannel;
        sentAt: Date;
        respondedAt: Date | null;
    }>;
    getReviewRequestByToken(token: string): Promise<{
        id: number;
        status: "completed" | "clicked";
        rating: number | null;
        respondedAt: Date | null;
        guest: {
            id: number;
            firstName: string;
            lastName: string;
        };
        booking: {
            bookingNumber: string;
            roomName: string;
            checkIn: Date;
            checkOut: Date;
        } | null;
    }>;
    submitReviewByToken(token: string, data: {
        rating: number;
        comment?: string;
    }): Promise<{
        id: number;
        status: import(".prisma/client").$Enums.ReviewRequestStatus;
        guestId: number;
        bookingId: number | null;
        rating: number | null;
        token: string;
        channel: import(".prisma/client").$Enums.CommChannel;
        sentAt: Date;
        respondedAt: Date | null;
    }>;
}
export declare const journeyService: JourneyService;
//# sourceMappingURL=journeyService.d.ts.map