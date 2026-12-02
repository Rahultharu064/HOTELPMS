import { Prisma, BookingStatus, PaymentMethod, IdType } from '@prisma/client';
interface OfflineReservationData {
    existingGuestId?: number;
    newGuestDetails?: {
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        address?: string;
        city?: string;
        country?: string;
        postalCode?: string;
        idType?: IdType;
        idNumber?: string;
        idProofImage?: string;
    };
    roomId: number;
    checkIn: Date;
    checkOut: Date;
    adults?: number;
    children?: number;
    status?: BookingStatus;
    specialRequests?: string;
    payment?: {
        amount: number;
        method: PaymentMethod;
        transactionId?: string;
    };
}
export declare class OfflineReservationService {
    createOfflineReservation(data: OfflineReservationData, userId?: number): Promise<{
        room: {
            roomType: {
                image: string | null;
                id: number;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                description: string | null;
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
        guest: {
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
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        roomId: number;
        guestId: number;
        discountAmount: Prisma.Decimal;
        bookingNumber: string;
        checkIn: Date;
        checkOut: Date;
        adults: number;
        children: number;
        totalAmount: Prisma.Decimal;
        couponCode: string | null;
        source: import(".prisma/client").$Enums.BookingSource;
        specialRequests: string | null;
    }>;
}
export {};
//# sourceMappingURL=offlineReservationService.d.ts.map