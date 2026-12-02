"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryLockService = exports.InventoryLockService = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../config/database");
const client_1 = require("@prisma/client");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const pricingService_1 = require("./pricingService");
const DEFAULT_HOLD_TTL_MINUTES = 10;
const isTransientLockError = (err) => {
    const anyErr = err;
    const code = anyErr?.code;
    const message = String(anyErr?.message || '');
    return (code === 'P2034' ||
        message.includes('Deadlock found') ||
        message.includes('Lock wait timeout') ||
        message.includes('1213') ||
        message.includes('1205'));
};
class InventoryLockService {
    /**
     * Retries transient MySQL deadlock/lock-timeout errors (up to `maxAttempts`)
     * while immediately bubbling business errors like 409 Conflict / 400 Bad Request.
     */
    async withLockRetry(fn, maxAttempts = 3) {
        let lastError;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await fn();
            }
            catch (err) {
                lastError = err;
                if (err instanceof ApiError_1.ApiError || !isTransientLockError(err) || attempt === maxAttempts) {
                    throw err;
                }
                await new Promise((r) => setTimeout(r, 40 * attempt + Math.floor(Math.random() * 40)));
            }
        }
        throw lastError;
    }
    /**
     * Acquires deterministic InnoDB `FOR UPDATE` row locks on the given room IDs
     * (sorted ascending to prevent deadlocks across concurrent multi-room swaps).
     */
    async lockRoomsForUpdate(tx, roomIds) {
        const uniqueSorted = Array.from(new Set(roomIds.filter((id) => Number.isInteger(id) && id > 0))).sort((a, b) => a - b);
        if (uniqueSorted.length === 0)
            return [];
        const rows = await tx.$queryRaw(client_1.Prisma.sql `SELECT id, status, capacity, roomTypeId FROM rooms WHERE id IN (${client_1.Prisma.join(uniqueSorted)}) ORDER BY id ASC FOR UPDATE`);
        return rows;
    }
    /**
     * Authoritative, transactional room availability check under an exclusive row lock.
     * Rejects overlaps against non-cancelled/non-no-show bookings AND active unexpired checkout holds.
     */
    async assertRoomAvailableInTx(tx, params) {
        const lockedRooms = await this.lockRoomsForUpdate(tx, [params.roomId]);
        const room = lockedRooms[0];
        if (!room) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Room not found');
        }
        if (['maintenance', 'out_of_service'].includes(room.status)) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Room is currently under ${room.status}`);
        }
        // Expire any stale holds on this room inside the lock before evaluating
        const now = new Date();
        await tx.inventoryHold.updateMany({
            where: {
                roomId: params.roomId,
                status: 'active',
                expiresAt: { lte: now },
            },
            data: { status: 'expired' },
        });
        const conflictingBooking = await tx.booking.findFirst({
            where: {
                roomId: params.roomId,
                id: params.excludeBookingId ? { not: params.excludeBookingId } : undefined,
                status: { notIn: ['cancelled', 'no_show'] },
                AND: [{ checkIn: { lt: params.checkOut } }, { checkOut: { gt: params.checkIn } }],
            },
            select: { id: true, bookingNumber: true },
        });
        if (conflictingBooking) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Room is not available for the requested dates (already booked)');
        }
        const conflictingHold = await tx.inventoryHold.findFirst({
            where: {
                roomId: params.roomId,
                status: 'active',
                expiresAt: { gt: now },
                holdToken: params.excludeHoldToken ? { not: params.excludeHoldToken } : undefined,
                AND: [{ checkIn: { lt: params.checkOut } }, { checkOut: { gt: params.checkIn } }],
            },
            select: { id: true, expiresAt: true },
        });
        if (conflictingHold) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Room is temporarily held by another guest during checkout. Please try again shortly.');
        }
        return room;
    }
    /**
     * Creates a temporary TTL-backed inventory hold during checkout under `FOR UPDATE` locking.
     */
    async createHold(input) {
        const checkInDate = new Date(input.checkIn);
        const checkOutDate = new Date(input.checkOut);
        // Validate restrictions, occupancy, and authoritative price quote first
        const quote = await pricingService_1.pricingService.quoteStay({
            roomId: input.roomId,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            adults: input.adults,
            children: input.children,
            ratePlanId: input.ratePlanId,
        });
        const ttl = Math.min(30, Math.max(2, input.ttlMinutes ?? DEFAULT_HOLD_TTL_MINUTES));
        const expiresAt = new Date(Date.now() + ttl * 60 * 1000);
        return this.withLockRetry(async () => {
            return database_1.prisma.$transaction(async (tx) => {
                // If refreshing an existing hold from the same checkout session, release/reuse cleanly
                if (input.existingHoldToken) {
                    const existing = await tx.inventoryHold.findUnique({
                        where: { holdToken: input.existingHoldToken },
                    });
                    if (existing && existing.status === 'active') {
                        await tx.inventoryHold.update({
                            where: { id: existing.id },
                            data: { status: 'released' },
                        });
                    }
                }
                await this.assertRoomAvailableInTx(tx, {
                    roomId: input.roomId,
                    checkIn: checkInDate,
                    checkOut: checkOutDate,
                });
                const holdToken = `HOLD-${node_crypto_1.default.randomBytes(12).toString('hex')}`;
                const hold = await tx.inventoryHold.create({
                    data: {
                        holdToken,
                        roomId: input.roomId,
                        ratePlanId: quote.ratePlan?.id ?? null,
                        checkIn: checkInDate,
                        checkOut: checkOutDate,
                        adults: input.adults ?? 1,
                        children: input.children ?? 0,
                        sessionKey: input.sessionKey ?? null,
                        guestEmail: input.guestEmail ?? null,
                        quotedTotal: new client_1.Prisma.Decimal(quote.grandTotal),
                        status: 'active',
                        expiresAt,
                    },
                });
                return { hold, quote };
            }, { isolationLevel: client_1.Prisma.TransactionIsolationLevel.ReadCommitted });
        });
    }
    async releaseHold(holdToken) {
        const hold = await database_1.prisma.inventoryHold.findUnique({ where: { holdToken } });
        if (!hold)
            return { released: false };
        if (hold.status === 'active') {
            await database_1.prisma.inventoryHold.update({
                where: { id: hold.id },
                data: { status: 'released' },
            });
        }
        return { released: true };
    }
    async expireStaleHolds() {
        const res = await database_1.prisma.inventoryHold.updateMany({
            where: {
                status: 'active',
                expiresAt: { lte: new Date() },
            },
            data: { status: 'expired' },
        });
        return res.count;
    }
    async listActiveHolds() {
        await this.expireStaleHolds();
        return database_1.prisma.inventoryHold.findMany({
            where: { status: 'active', expiresAt: { gt: new Date() } },
            include: {
                room: { select: { id: true, roomNumber: true, name: true, roomType: { select: { name: true } } } },
                ratePlan: { select: { id: true, code: true, name: true } },
            },
            orderBy: { expiresAt: 'asc' },
        });
    }
}
exports.InventoryLockService = InventoryLockService;
exports.inventoryLockService = new InventoryLockService();
//# sourceMappingURL=inventoryLockService.js.map