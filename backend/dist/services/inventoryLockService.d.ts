import { Prisma } from '@prisma/client';
export declare class InventoryLockService {
    /**
     * Retries transient MySQL deadlock/lock-timeout errors (up to `maxAttempts`)
     * while immediately bubbling business errors like 409 Conflict / 400 Bad Request.
     */
    withLockRetry<T>(fn: () => Promise<T>, maxAttempts?: number): Promise<T>;
    /**
     * Acquires deterministic InnoDB `FOR UPDATE` row locks on the given room IDs
     * (sorted ascending to prevent deadlocks across concurrent multi-room swaps).
     */
    lockRoomsForUpdate(tx: Prisma.TransactionClient, roomIds: number[]): Promise<{
        id: number;
        status: string;
        capacity: number;
        roomTypeId: number;
    }[]>;
    /**
     * Authoritative, transactional room availability check under an exclusive row lock.
     * Rejects overlaps against non-cancelled/non-no-show bookings AND active unexpired checkout holds.
     */
    assertRoomAvailableInTx(tx: Prisma.TransactionClient, params: {
        roomId: number;
        checkIn: Date;
        checkOut: Date;
        excludeBookingId?: number;
        excludeHoldToken?: string | null;
        allowOccupiedRoomStatus?: boolean;
    }): Promise<{
        id: number;
        status: string;
        capacity: number;
        roomTypeId: number;
    }>;
    /**
     * Creates a temporary TTL-backed inventory hold during checkout under `FOR UPDATE` locking.
     */
    createHold(input: {
        roomId: number;
        ratePlanId?: number | null;
        checkIn: Date | string;
        checkOut: Date | string;
        adults?: number;
        children?: number;
        guestEmail?: string;
        sessionKey?: string;
        existingHoldToken?: string;
        ttlMinutes?: number;
    }): Promise<{
        hold: {
            sessionKey: string | null;
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.HoldStatus;
            roomId: number;
            bookingId: number | null;
            expiresAt: Date;
            checkIn: Date;
            checkOut: Date;
            ratePlanId: number | null;
            holdToken: string;
            adults: number;
            children: number;
            guestEmail: string | null;
            quotedTotal: Prisma.Decimal;
        };
        quote: import("./pricingService").StayQuote;
    }>;
    releaseHold(holdToken: string): Promise<{
        released: boolean;
    }>;
    expireStaleHolds(): Promise<number>;
    listActiveHolds(): Promise<({
        room: {
            roomType: {
                name: string;
            };
            id: number;
            name: string;
            roomNumber: string;
        };
        ratePlan: {
            id: number;
            name: string;
            code: string;
        } | null;
    } & {
        sessionKey: string | null;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.HoldStatus;
        roomId: number;
        bookingId: number | null;
        expiresAt: Date;
        checkIn: Date;
        checkOut: Date;
        ratePlanId: number | null;
        holdToken: string;
        adults: number;
        children: number;
        guestEmail: string | null;
        quotedTotal: Prisma.Decimal;
    })[]>;
}
export declare const inventoryLockService: InventoryLockService;
//# sourceMappingURL=inventoryLockService.d.ts.map