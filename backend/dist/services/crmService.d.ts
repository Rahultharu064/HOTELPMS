import { CommChannel, Prisma, VipLevel } from '@prisma/client';
export interface SegmentRule {
    field: 'totalBookings' | 'totalSpent' | 'vipLevel' | 'isCorporate' | 'marketingOptIn' | 'whatsappOptIn' | 'country' | 'daysSinceLastStay' | 'tag';
    op: 'eq' | 'neq' | 'gte' | 'lte' | 'in' | 'contains';
    value: string | number | boolean | Array<string | number>;
}
export declare class CrmService {
    getOverview(): Promise<{
        kpis: {
            totalGuests: number;
            vipGuests: number;
            corporateGuests: number;
            corporateProfiles: number;
            marketingOptInCount: number;
            whatsappOptInCount: number;
            activeCampaigns: number;
            sentMessagesCount: number;
            completedReviewRequests: number;
            pendingReviewRequests: number;
            averageReviewRating: number;
        };
        upcomingMilestones: {
            guestId: number;
            guestName: string;
            email: string;
            vipLevel: VipLevel;
            type: "birthday" | "anniversary";
            date: Date;
        }[];
        recentCommunications: ({
            guest: {
                id: number;
                email: string;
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
    }>;
    getGuest360(guestId: number): Promise<{
        statistics: {
            totalSpent: number;
            totalBookings: number;
            completedBookings: number;
            cancelledBookings: number;
            activeBookings: number;
            lastVisitDate: Date;
            daysSinceLastStay: number | null;
        };
        corporateProfile: {
            id: number;
            email: string | null;
            phone: string | null;
            address: string | null;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            companyName: string;
            contactPerson: string | null;
            taxId: string | null;
            negotiatedRate: Prisma.Decimal | null;
            billingNotes: string | null;
        } | null;
        preferenceItems: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            value: string;
            guestId: number;
            category: string;
            notes: string | null;
        }[];
        tags: {
            id: number;
            createdAt: Date;
            guestId: number;
            tag: string;
        }[];
        communications: ({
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
        reviewRequests: {
            id: number;
            status: import(".prisma/client").$Enums.ReviewRequestStatus;
            guestId: number;
            bookingId: number | null;
            rating: number | null;
            token: string;
            channel: import(".prisma/client").$Enums.CommChannel;
            sentAt: Date;
            respondedAt: Date | null;
        }[];
        bookings: ({
            room: {
                roomType: {
                    image: string | null;
                    id: number;
                    createdAt: Date;
                    updatedAt: Date;
                    name: string;
                    description: string | null;
                    baseAdults: number;
                    baseChildren: number;
                    maxAdults: number;
                    maxChildren: number;
                    extraAdultCharge: Prisma.Decimal;
                    extraChildCharge: Prisma.Decimal;
                    earlyCheckInFee: Prisma.Decimal;
                    lateCheckOutFee: Prisma.Decimal;
                };
            } & {
                id: number;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                description: string | null;
                status: import(".prisma/client").$Enums.RoomStatus;
                slug: string;
                roomNumber: string;
                roomTypeId: number;
                capacity: number;
                basePrice: Prisma.Decimal;
                floor: number | null;
                size: number | null;
                bedType: import(".prisma/client").$Enums.BedType | null;
                view: string | null;
                isFeatured: boolean;
            };
            payments: {
                id: number;
                createdAt: Date;
                updatedAt: Date;
                status: import(".prisma/client").$Enums.PaymentStatus;
                bookingId: number | null;
                provider: string | null;
                method: import(".prisma/client").$Enums.PaymentMethod;
                amount: Prisma.Decimal;
                createdBy: string | null;
                idempotencyKey: string | null;
                serviceOrderId: number | null;
                refundedAmount: Prisma.Decimal;
                currency: string;
                kind: import(".prisma/client").$Enums.PaymentKind;
                transactionId: string | null;
                reference: string | null;
                paidAt: Date | null;
                verifiedAt: Date | null;
                failureReason: string | null;
                retryCount: number;
                notes: string | null;
                paymentData: Prisma.JsonValue | null;
            }[];
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            earlyCheckInFee: Prisma.Decimal;
            lateCheckOutFee: Prisma.Decimal;
            status: import(".prisma/client").$Enums.BookingStatus;
            roomId: number;
            guestId: number;
            discountAmount: Prisma.Decimal;
            bookingNumber: string;
            checkIn: Date;
            checkOut: Date;
            idempotencyKey: string | null;
            upgradedFromRoomId: number | null;
            ratePlanId: number | null;
            cancellationPolicyId: number | null;
            holdToken: string | null;
            nights: number;
            adults: number;
            children: number;
            baseRoomTotal: Prisma.Decimal;
            extraPersonCharge: Prisma.Decimal;
            earlyCheckInRequested: boolean;
            lateCheckOutRequested: boolean;
            serviceChargeAmount: Prisma.Decimal;
            taxAmount: Prisma.Decimal;
            totalAmount: Prisma.Decimal;
            pricingBreakdown: Prisma.JsonValue | null;
            couponCode: string | null;
            cancellationPenalty: Prisma.Decimal;
            cancelledAt: Date | null;
            cancellationReason: string | null;
            source: import(".prisma/client").$Enums.BookingSource;
            specialRequests: string | null;
        })[];
        reviews: ({
            roomType: {
                id: number;
                name: string;
            } | null;
        } & {
            id: number;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.ReviewStatus;
            roomTypeId: number | null;
            guestId: number;
            bookingId: number | null;
            rating: number;
            comment: string | null;
            proofImage: string | null;
            staffReply: string | null;
        })[];
        id: number;
        email: string;
        phone: string | null;
        password: string | null;
        firstName: string;
        lastName: string;
        address: string | null;
        city: string | null;
        country: string | null;
        postalCode: string | null;
        idType: import(".prisma/client").$Enums.IdType | null;
        idNumber: string | null;
        idProofImage: string | null;
        profileImage: string | null;
        googleId: string | null;
        otp: string | null;
        otpExpires: Date | null;
        resetToken: string | null;
        resetTokenExpires: Date | null;
        isVerified: boolean;
        totalBookings: number;
        totalSpent: Prisma.Decimal;
        createdAt: Date;
        updatedAt: Date;
        dateOfBirth: Date | null;
        anniversaryDate: Date | null;
        vipLevel: import(".prisma/client").$Enums.VipLevel;
        isCorporate: boolean;
        corporateId: number | null;
        preferencesNote: string | null;
        internalNotes: string | null;
        marketingOptIn: boolean;
        whatsappOptIn: boolean;
        consentSource: string | null;
        consentUpdatedAt: Date | null;
    }>;
    updateGuestCrm(guestId: number, data: {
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
    }): Promise<{
        corporateProfile: {
            id: number;
            email: string | null;
            phone: string | null;
            address: string | null;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            companyName: string;
            contactPerson: string | null;
            taxId: string | null;
            negotiatedRate: Prisma.Decimal | null;
            billingNotes: string | null;
        } | null;
        preferenceItems: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            value: string;
            guestId: number;
            category: string;
            notes: string | null;
        }[];
        tags: {
            id: number;
            createdAt: Date;
            guestId: number;
            tag: string;
        }[];
    } & {
        id: number;
        email: string;
        phone: string | null;
        password: string | null;
        firstName: string;
        lastName: string;
        address: string | null;
        city: string | null;
        country: string | null;
        postalCode: string | null;
        idType: import(".prisma/client").$Enums.IdType | null;
        idNumber: string | null;
        idProofImage: string | null;
        profileImage: string | null;
        googleId: string | null;
        otp: string | null;
        otpExpires: Date | null;
        resetToken: string | null;
        resetTokenExpires: Date | null;
        isVerified: boolean;
        totalBookings: number;
        totalSpent: Prisma.Decimal;
        createdAt: Date;
        updatedAt: Date;
        dateOfBirth: Date | null;
        anniversaryDate: Date | null;
        vipLevel: import(".prisma/client").$Enums.VipLevel;
        isCorporate: boolean;
        corporateId: number | null;
        preferencesNote: string | null;
        internalNotes: string | null;
        marketingOptIn: boolean;
        whatsappOptIn: boolean;
        consentSource: string | null;
        consentUpdatedAt: Date | null;
    }>;
    addPreference(guestId: number, data: {
        category: string;
        value: string;
        notes?: string | null;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        value: string;
        guestId: number;
        category: string;
        notes: string | null;
    }>;
    updatePreference(guestId: number, prefId: number, data: {
        category?: string;
        value?: string;
        notes?: string | null;
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        value: string;
        guestId: number;
        category: string;
        notes: string | null;
    }>;
    deletePreference(guestId: number, prefId: number): Promise<{
        message: string;
    }>;
    addTag(guestId: number, tag: string): Promise<{
        id: number;
        createdAt: Date;
        guestId: number;
        tag: string;
    }>;
    removeTag(guestId: number, tag: string): Promise<{
        message: string;
    }>;
    listCorporates(filters: {
        search?: string;
        isActive?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        corporates: ({
            _count: {
                guests: number;
            };
        } & {
            id: number;
            email: string | null;
            phone: string | null;
            address: string | null;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            companyName: string;
            contactPerson: string | null;
            taxId: string | null;
            negotiatedRate: Prisma.Decimal | null;
            billingNotes: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getCorporate(id: number): Promise<{
        guests: {
            id: number;
            email: string;
            phone: string | null;
            firstName: string;
            lastName: string;
            totalBookings: number;
            totalSpent: Prisma.Decimal;
            vipLevel: import(".prisma/client").$Enums.VipLevel;
        }[];
    } & {
        id: number;
        email: string | null;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        companyName: string;
        contactPerson: string | null;
        taxId: string | null;
        negotiatedRate: Prisma.Decimal | null;
        billingNotes: string | null;
    }>;
    createCorporate(data: {
        companyName: string;
        contactPerson?: string | null;
        email?: string | null;
        phone?: string | null;
        address?: string | null;
        taxId?: string | null;
        negotiatedRate?: number | null;
        billingNotes?: string | null;
        isActive?: boolean;
    }): Promise<{
        _count: {
            guests: number;
        };
    } & {
        id: number;
        email: string | null;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        companyName: string;
        contactPerson: string | null;
        taxId: string | null;
        negotiatedRate: Prisma.Decimal | null;
        billingNotes: string | null;
    }>;
    updateCorporate(id: number, data: {
        companyName?: string;
        contactPerson?: string | null;
        email?: string | null;
        phone?: string | null;
        address?: string | null;
        taxId?: string | null;
        negotiatedRate?: number | null;
        billingNotes?: string | null;
        isActive?: boolean;
    }): Promise<{
        _count: {
            guests: number;
        };
    } & {
        id: number;
        email: string | null;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        companyName: string;
        contactPerson: string | null;
        taxId: string | null;
        negotiatedRate: Prisma.Decimal | null;
        billingNotes: string | null;
    }>;
    deleteCorporate(id: number): Promise<{
        message: string;
    }>;
    listSegments(): Promise<{
        matchedCount: number;
        _count: {
            campaigns: number;
        };
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        rules: Prisma.JsonValue;
        isSystem: boolean;
    }[]>;
    createSegment(data: {
        name: string;
        description?: string | null;
        rules: SegmentRule[];
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        rules: Prisma.JsonValue;
        isSystem: boolean;
    }>;
    updateSegment(id: number, data: {
        name?: string;
        description?: string | null;
        rules?: SegmentRule[];
    }): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        rules: Prisma.JsonValue;
        isSystem: boolean;
    }>;
    deleteSegment(id: number): Promise<{
        message: string;
    }>;
    previewSegment(rules: SegmentRule[], options?: {
        channel?: CommChannel;
        respectConsent?: boolean;
    }): Promise<{
        totalMatched: number;
        guests: {
            id: number;
            firstName: string;
            lastName: string;
            email: string;
            phone: string | null;
            vipLevel: import(".prisma/client").$Enums.VipLevel;
            isCorporate: boolean;
            totalBookings: number;
            totalSpent: number;
            marketingOptIn: boolean;
            whatsappOptIn: boolean;
            daysSinceLastStay: number | null;
            tags: string[];
        }[];
    }>;
    previewSegmentById(id: number, options?: {
        channel?: CommChannel;
        respectConsent?: boolean;
    }): Promise<{
        totalMatched: number;
        guests: {
            id: number;
            firstName: string;
            lastName: string;
            email: string;
            phone: string | null;
            vipLevel: import(".prisma/client").$Enums.VipLevel;
            isCorporate: boolean;
            totalBookings: number;
            totalSpent: number;
            marketingOptIn: boolean;
            whatsappOptIn: boolean;
            daysSinceLastStay: number | null;
            tags: string[];
        }[];
        segment: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            description: string | null;
            rules: Prisma.JsonValue;
            isSystem: boolean;
        };
    }>;
    resolveSegmentGuests(segmentId: number | null | undefined): Promise<{
        daysSinceLastStay: number | null;
        tagNames: string[];
        tags: {
            tag: string;
        }[];
        bookings: {
            checkOut: Date;
        }[];
        id: number;
        email: string;
        phone: string | null;
        password: string | null;
        firstName: string;
        lastName: string;
        address: string | null;
        city: string | null;
        country: string | null;
        postalCode: string | null;
        idType: import(".prisma/client").$Enums.IdType | null;
        idNumber: string | null;
        idProofImage: string | null;
        profileImage: string | null;
        googleId: string | null;
        otp: string | null;
        otpExpires: Date | null;
        resetToken: string | null;
        resetTokenExpires: Date | null;
        isVerified: boolean;
        totalBookings: number;
        totalSpent: Prisma.Decimal;
        createdAt: Date;
        updatedAt: Date;
        dateOfBirth: Date | null;
        anniversaryDate: Date | null;
        vipLevel: import(".prisma/client").$Enums.VipLevel;
        isCorporate: boolean;
        corporateId: number | null;
        preferencesNote: string | null;
        internalNotes: string | null;
        marketingOptIn: boolean;
        whatsappOptIn: boolean;
        consentSource: string | null;
        consentUpdatedAt: Date | null;
    }[]>;
    private loadGuestsForEvaluation;
    private filterGuestsByRules;
}
export declare const crmService: CrmService;
//# sourceMappingURL=crmService.d.ts.map