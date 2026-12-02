"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pricingService = exports.PricingService = void 0;
const database_1 = require("../config/database");
const client_1 = require("@prisma/client");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const couponService_1 = require("./couponService");
const taxService_1 = require("./taxService");
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const num = (v) => (v == null ? 0 : Number(v));
const toDateKey = (d) => {
    const iso = d.toISOString();
    return iso.slice(0, 10);
};
const toUtcMidnight = (d) => new Date(`${toDateKey(d)}T00:00:00.000Z`);
class PricingService {
    couponService = new couponService_1.CouponService();
    async quoteStay(input) {
        const checkInDate = new Date(input.checkIn);
        const checkOutDate = new Date(input.checkOut);
        if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid check-in or check-out date');
        }
        if (checkOutDate <= checkInDate) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Check-out date must be after check-in date');
        }
        const startDay = toUtcMidnight(checkInDate);
        const endDay = toUtcMidnight(checkOutDate);
        const nights = Math.max(1, Math.round((endDay.getTime() - startDay.getTime()) / MS_PER_DAY));
        const adults = input.adults ?? 1;
        const children = input.children ?? 0;
        if (adults < 1 || children < 0) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid guest occupancy');
        }
        const room = await database_1.prisma.room.findUnique({
            where: { id: input.roomId },
            include: { roomType: true },
        });
        if (!room) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Room not found');
        }
        if (['maintenance', 'out_of_service'].includes(room.status)) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Room is currently under ${room.status}`);
        }
        const totalPersons = adults + children;
        if (room.capacity < totalPersons) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Room capacity (${room.capacity}) exceeded by ${totalPersons} guests`);
        }
        if (room.roomType.maxAdults > 0 && adults > room.roomType.maxAdults) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Maximum adults allowed for ${room.roomType.name} is ${room.roomType.maxAdults}`);
        }
        if (room.roomType.maxChildren >= 0 && children > room.roomType.maxChildren && totalPersons > room.roomType.baseAdults) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Maximum children allowed for ${room.roomType.name} is ${room.roomType.maxChildren}`);
        }
        // Resolve RatePlan
        let ratePlan = null;
        if (input.ratePlanId) {
            ratePlan = await database_1.prisma.ratePlan.findUnique({
                where: { id: input.ratePlanId },
                include: { cancellationPolicy: true },
            });
            if (!ratePlan || !ratePlan.isActive) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Selected rate plan is not active');
            }
            if (ratePlan.roomTypeId && ratePlan.roomTypeId !== room.roomTypeId) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Selected rate plan does not apply to this room type');
            }
            if (ratePlan.validFrom && startDay < toUtcMidnight(ratePlan.validFrom)) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Selected rate plan is not valid for these dates');
            }
            if (ratePlan.validTo && endDay > new Date(toUtcMidnight(ratePlan.validTo).getTime() + MS_PER_DAY)) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Selected rate plan has expired for these dates');
            }
        }
        else {
            const candidates = await database_1.prisma.ratePlan.findMany({
                where: {
                    isActive: true,
                    OR: [{ roomTypeId: room.roomTypeId }, { roomTypeId: null }],
                },
                include: { cancellationPolicy: true },
                orderBy: [{ isDefault: 'desc' }, { roomTypeId: 'desc' }, { id: 'asc' }],
            });
            ratePlan = candidates[0] ?? null;
        }
        // Resolve CancellationPolicy
        let policy = ratePlan?.cancellationPolicy ?? null;
        if (!policy) {
            policy = await database_1.prisma.cancellationPolicy.findFirst({
                where: { isActive: true },
                orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
            });
        }
        // Load DateRateOverrides covering the stay nights
        const overrides = await database_1.prisma.dateRateOverride.findMany({
            where: {
                roomTypeId: room.roomTypeId,
                date: { gte: startDay, lt: endDay },
                OR: ratePlan ? [{ ratePlanId: ratePlan.id }, { ratePlanId: null }] : [{ ratePlanId: null }],
            },
        });
        const pickOverride = (dateKey) => {
            const planMatch = ratePlan
                ? overrides.find((o) => toDateKey(o.date) === dateKey && o.ratePlanId === ratePlan.id)
                : undefined;
            return planMatch ?? overrides.find((o) => toDateKey(o.date) === dateKey && o.ratePlanId === null);
        };
        // Check stay restrictions (min/max stay) using check-in night override or ratePlan
        const checkInOverride = pickOverride(toDateKey(startDay));
        const minStay = checkInOverride?.minStayNights ?? ratePlan?.minStayNights ?? 1;
        const maxStay = checkInOverride?.maxStayNights ?? ratePlan?.maxStayNights ?? null;
        if (nights < minStay) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Minimum stay requirement is ${minStay} night${minStay > 1 ? 's' : ''} for these dates`);
        }
        if (maxStay !== null && nights > maxStay) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Maximum stay allowed is ${maxStay} night${maxStay > 1 ? 's' : ''} for these dates`);
        }
        const includedAdults = ratePlan?.baseAdults ?? room.roomType.baseAdults ?? 2;
        const includedChildren = ratePlan?.baseChildren ?? room.roomType.baseChildren ?? 0;
        const extraAdults = Math.max(0, adults - includedAdults);
        const extraChildren = Math.max(0, children - includedChildren);
        const nightlyBreakdown = [];
        let baseRoomTotal = 0;
        let extraPersonCharge = 0;
        for (let i = 0; i < nights; i++) {
            const nightDate = new Date(startDay.getTime() + i * MS_PER_DAY);
            const dateKey = toDateKey(nightDate);
            const override = pickOverride(dateKey);
            if (override?.isClosed) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, `Room type ${room.roomType.name} is closed for stay on ${dateKey}`);
            }
            let roomRate = num(room.basePrice);
            if (ratePlan) {
                const adj = num(ratePlan.priceAdjustmentValue);
                if (ratePlan.priceAdjustmentType === 'fixed_rate') {
                    roomRate = adj;
                }
                else if (ratePlan.priceAdjustmentType === 'percentage') {
                    roomRate = round2(roomRate * (1 + adj / 100));
                }
                else if (ratePlan.priceAdjustmentType === 'fixed_delta') {
                    roomRate = round2(roomRate + adj);
                }
            }
            let overrideApplied = false;
            if (override?.price != null) {
                roomRate = num(override.price);
                overrideApplied = true;
            }
            roomRate = Math.max(0, round2(roomRate));
            const adultFee = override?.extraAdultCharge != null
                ? num(override.extraAdultCharge)
                : ratePlan?.extraAdultCharge != null
                    ? num(ratePlan.extraAdultCharge)
                    : num(room.roomType.extraAdultCharge);
            const childFee = override?.extraChildCharge != null
                ? num(override.extraChildCharge)
                : ratePlan?.extraChildCharge != null
                    ? num(ratePlan.extraChildCharge)
                    : num(room.roomType.extraChildCharge);
            const nightExtra = round2(extraAdults * adultFee + extraChildren * childFee);
            baseRoomTotal = round2(baseRoomTotal + roomRate);
            extraPersonCharge = round2(extraPersonCharge + nightExtra);
            nightlyBreakdown.push({
                date: dateKey,
                roomRate,
                extraPersonFee: nightExtra,
                total: round2(roomRate + nightExtra),
                overrideApplied,
                note: override?.note ?? null,
            });
        }
        const earlyCheckInRequested = Boolean(input.earlyCheckInRequested);
        const lateCheckOutRequested = Boolean(input.lateCheckOutRequested);
        const earlyCheckInFee = earlyCheckInRequested
            ? round2(ratePlan?.earlyCheckInFee != null
                ? num(ratePlan.earlyCheckInFee)
                : num(room.roomType.earlyCheckInFee))
            : 0;
        const lateCheckOutFee = lateCheckOutRequested
            ? round2(ratePlan?.lateCheckOutFee != null
                ? num(ratePlan.lateCheckOutFee)
                : num(room.roomType.lateCheckOutFee))
            : 0;
        const subtotal = round2(baseRoomTotal + extraPersonCharge + earlyCheckInFee + lateCheckOutFee);
        const includeFees = input.includeTaxesAndFees !== false;
        let serviceChargeAmount = 0;
        let taxAmount = 0;
        if (includeFees) {
            serviceChargeAmount = round2(subtotal * 0.1);
            const dbTax = await taxService_1.taxService.computeTax(subtotal, 'room');
            taxAmount = dbTax.taxAmount > 0 ? dbTax.taxAmount : round2(subtotal * 0.13);
        }
        const preDiscountTotal = round2(subtotal + serviceChargeAmount + taxAmount);
        let discountAmount = 0;
        let couponCode = null;
        let couponId = null;
        if (input.couponCode) {
            const couponResult = await this.couponService.validateCoupon(input.couponCode, preDiscountTotal);
            discountAmount = couponResult.discountAmount;
            couponCode = couponResult.coupon.code;
            couponId = couponResult.coupon.id;
        }
        const grandTotal = Math.max(0, round2(preDiscountTotal - discountAmount));
        return {
            roomId: room.id,
            roomTypeId: room.roomTypeId,
            roomNumber: room.roomNumber,
            roomName: room.name,
            roomTypeName: room.roomType.name,
            checkIn: checkInDate.toISOString(),
            checkOut: checkOutDate.toISOString(),
            nights,
            occupancy: {
                adults,
                children,
                includedAdults,
                includedChildren,
                extraAdults,
                extraChildren,
            },
            ratePlan: ratePlan
                ? {
                    id: ratePlan.id,
                    code: ratePlan.code,
                    name: ratePlan.name,
                    mealPlan: ratePlan.mealPlan,
                }
                : null,
            cancellationPolicy: policy
                ? {
                    id: policy.id,
                    name: policy.name,
                    description: policy.description,
                    isRefundable: policy.isRefundable,
                    freeCancelHours: policy.freeCancelHours,
                    penaltyType: policy.penaltyType,
                    penaltyValue: num(policy.penaltyValue),
                }
                : null,
            nightlyBreakdown,
            baseRoomTotal,
            extraPersonCharge,
            earlyCheckInRequested,
            earlyCheckInFee,
            lateCheckOutRequested,
            lateCheckOutFee,
            subtotal,
            serviceChargeAmount,
            taxAmount,
            preDiscountTotal,
            discountAmount,
            couponCode,
            couponId,
            grandTotal,
        };
    }
    /**
     * Evaluates cancellation penalty & refundable amount against the booking's policy.
     */
    async computeCancellationOutcome(bookingId, now = new Date()) {
        const booking = await database_1.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                cancellationPolicy: true,
                payments: { where: { status: 'completed' } },
            },
        });
        if (!booking) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Booking not found');
        }
        let policy = booking.cancellationPolicy;
        if (!policy) {
            policy = await database_1.prisma.cancellationPolicy.findFirst({
                where: { isActive: true },
                orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
            });
        }
        const total = num(booking.totalAmount);
        const completedPaid = round2(booking.payments.reduce((sum, p) => sum + num(p.amount), 0));
        const hoursUntilCheckIn = (booking.checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);
        let isFreeCancellation = true;
        let penaltyAmount = 0;
        if (policy) {
            if (!policy.isRefundable) {
                isFreeCancellation = false;
                penaltyAmount = total;
            }
            else if (hoursUntilCheckIn < policy.freeCancelHours) {
                isFreeCancellation = false;
                const pVal = num(policy.penaltyValue);
                switch (policy.penaltyType) {
                    case 'full':
                        penaltyAmount = total;
                        break;
                    case 'percentage':
                        penaltyAmount = round2((total * pVal) / 100);
                        break;
                    case 'fixed':
                        penaltyAmount = Math.min(total, pVal);
                        break;
                    case 'first_night': {
                        const breakdown = booking.pricingBreakdown;
                        const firstNight = Array.isArray(breakdown?.nightlyBreakdown) && breakdown.nightlyBreakdown[0]?.total
                            ? Number(breakdown.nightlyBreakdown[0].total)
                            : round2(total / Math.max(1, booking.nights || 1));
                        penaltyAmount = Math.min(total, firstNight);
                        break;
                    }
                }
            }
        }
        penaltyAmount = Math.min(total, Math.max(0, round2(penaltyAmount)));
        const refundableAmount = Math.max(0, round2(completedPaid - penaltyAmount));
        return {
            bookingId: booking.id,
            bookingNumber: booking.bookingNumber,
            totalAmount: total,
            completedPaid,
            hoursUntilCheckIn: round2(hoursUntilCheckIn),
            isFreeCancellation,
            penaltyAmount,
            refundableAmount,
            policy: policy
                ? {
                    id: policy.id,
                    name: policy.name,
                    isRefundable: policy.isRefundable,
                    freeCancelHours: policy.freeCancelHours,
                    penaltyType: policy.penaltyType,
                    penaltyValue: num(policy.penaltyValue),
                }
                : null,
        };
    }
    // ── Rate Plans CRUD ───────────────────────────────────────────
    async listRatePlans(filters = {}) {
        const where = {};
        if (filters.activeOnly)
            where.isActive = true;
        if (filters.publicOnly)
            where.isPublic = true;
        if (filters.roomTypeId) {
            where.OR = [{ roomTypeId: filters.roomTypeId }, { roomTypeId: null }];
        }
        return database_1.prisma.ratePlan.findMany({
            where,
            include: {
                roomType: { select: { id: true, name: true } },
                cancellationPolicy: true,
            },
            orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
        });
    }
    async createRatePlan(data) {
        const code = data.code.trim().toUpperCase();
        const clash = await database_1.prisma.ratePlan.findUnique({ where: { code } });
        if (clash)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, `Rate plan code "${code}" already exists`);
        return database_1.prisma.$transaction(async (tx) => {
            if (data.isDefault) {
                await tx.ratePlan.updateMany({
                    where: { roomTypeId: data.roomTypeId ?? null },
                    data: { isDefault: false },
                });
            }
            return tx.ratePlan.create({
                data: {
                    code,
                    name: data.name.trim(),
                    description: data.description ?? null,
                    roomTypeId: data.roomTypeId ?? null,
                    cancellationPolicyId: data.cancellationPolicyId ?? null,
                    mealPlan: data.mealPlan ?? 'room_only',
                    priceAdjustmentType: data.priceAdjustmentType ?? 'percentage',
                    priceAdjustmentValue: new client_1.Prisma.Decimal(data.priceAdjustmentValue ?? 0),
                    baseAdults: data.baseAdults ?? 2,
                    baseChildren: data.baseChildren ?? 0,
                    extraAdultCharge: data.extraAdultCharge != null ? new client_1.Prisma.Decimal(data.extraAdultCharge) : null,
                    extraChildCharge: data.extraChildCharge != null ? new client_1.Prisma.Decimal(data.extraChildCharge) : null,
                    minStayNights: data.minStayNights ?? 1,
                    maxStayNights: data.maxStayNights ?? null,
                    earlyCheckInFee: data.earlyCheckInFee != null ? new client_1.Prisma.Decimal(data.earlyCheckInFee) : null,
                    lateCheckOutFee: data.lateCheckOutFee != null ? new client_1.Prisma.Decimal(data.lateCheckOutFee) : null,
                    isPublic: data.isPublic ?? true,
                    isDefault: data.isDefault ?? false,
                    isActive: data.isActive ?? true,
                    validFrom: data.validFrom ? toUtcMidnight(new Date(data.validFrom)) : null,
                    validTo: data.validTo ? toUtcMidnight(new Date(data.validTo)) : null,
                },
                include: { roomType: { select: { id: true, name: true } }, cancellationPolicy: true },
            });
        });
    }
    async updateRatePlan(id, data) {
        const existing = await database_1.prisma.ratePlan.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Rate plan not found');
        return database_1.prisma.$transaction(async (tx) => {
            if (data.isDefault) {
                await tx.ratePlan.updateMany({
                    where: { id: { not: id }, roomTypeId: data.roomTypeId ?? existing.roomTypeId },
                    data: { isDefault: false },
                });
            }
            return tx.ratePlan.update({
                where: { id },
                data: {
                    code: data.code?.trim().toUpperCase(),
                    name: data.name?.trim(),
                    description: data.description,
                    roomTypeId: data.roomTypeId,
                    cancellationPolicyId: data.cancellationPolicyId,
                    mealPlan: data.mealPlan,
                    priceAdjustmentType: data.priceAdjustmentType,
                    priceAdjustmentValue: data.priceAdjustmentValue !== undefined ? new client_1.Prisma.Decimal(data.priceAdjustmentValue) : undefined,
                    baseAdults: data.baseAdults,
                    baseChildren: data.baseChildren,
                    extraAdultCharge: data.extraAdultCharge === undefined
                        ? undefined
                        : data.extraAdultCharge === null
                            ? null
                            : new client_1.Prisma.Decimal(data.extraAdultCharge),
                    extraChildCharge: data.extraChildCharge === undefined
                        ? undefined
                        : data.extraChildCharge === null
                            ? null
                            : new client_1.Prisma.Decimal(data.extraChildCharge),
                    minStayNights: data.minStayNights,
                    maxStayNights: data.maxStayNights,
                    earlyCheckInFee: data.earlyCheckInFee === undefined
                        ? undefined
                        : data.earlyCheckInFee === null
                            ? null
                            : new client_1.Prisma.Decimal(data.earlyCheckInFee),
                    lateCheckOutFee: data.lateCheckOutFee === undefined
                        ? undefined
                        : data.lateCheckOutFee === null
                            ? null
                            : new client_1.Prisma.Decimal(data.lateCheckOutFee),
                    isPublic: data.isPublic,
                    isDefault: data.isDefault,
                    isActive: data.isActive,
                    validFrom: data.validFrom === undefined
                        ? undefined
                        : data.validFrom === null
                            ? null
                            : toUtcMidnight(new Date(data.validFrom)),
                    validTo: data.validTo === undefined
                        ? undefined
                        : data.validTo === null
                            ? null
                            : toUtcMidnight(new Date(data.validTo)),
                },
                include: { roomType: { select: { id: true, name: true } }, cancellationPolicy: true },
            });
        });
    }
    async deleteRatePlan(id) {
        const existing = await database_1.prisma.ratePlan.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Rate plan not found');
        await database_1.prisma.ratePlan.delete({ where: { id } });
        return { message: 'Rate plan deleted' };
    }
    // ── Date-Specific Pricing & Restrictions CRUD ─────────────────
    async listDateOverrides(filters = {}) {
        const where = {};
        if (filters.roomTypeId)
            where.roomTypeId = filters.roomTypeId;
        if (filters.ratePlanId)
            where.ratePlanId = filters.ratePlanId;
        if (filters.startDate || filters.endDate) {
            where.date = {
                ...(filters.startDate ? { gte: toUtcMidnight(filters.startDate) } : {}),
                ...(filters.endDate ? { lte: toUtcMidnight(filters.endDate) } : {}),
            };
        }
        return database_1.prisma.dateRateOverride.findMany({
            where,
            include: {
                roomType: { select: { id: true, name: true } },
                ratePlan: { select: { id: true, code: true, name: true } },
            },
            orderBy: [{ date: 'asc' }, { roomTypeId: 'asc' }],
        });
    }
    async upsertDateOverrides(data) {
        const start = toUtcMidnight(new Date(data.startDate));
        const end = data.endDate ? toUtcMidnight(new Date(data.endDate)) : start;
        if (end < start) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'endDate cannot be before startDate');
        }
        const dayCount = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
        if (dayCount > 366) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Cannot bulk-update more than 366 dates at once');
        }
        const roomType = await database_1.prisma.roomType.findUnique({ where: { id: data.roomTypeId } });
        if (!roomType)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Room type not found');
        const results = await database_1.prisma.$transaction(async (tx) => {
            const saved = [];
            for (let i = 0; i < dayCount; i++) {
                const targetDate = new Date(start.getTime() + i * MS_PER_DAY);
                const existing = await tx.dateRateOverride.findFirst({
                    where: {
                        roomTypeId: data.roomTypeId,
                        ratePlanId: data.ratePlanId ?? null,
                        date: targetDate,
                    },
                });
                const payload = {
                    roomTypeId: data.roomTypeId,
                    ratePlanId: data.ratePlanId ?? null,
                    date: targetDate,
                    price: data.price != null ? new client_1.Prisma.Decimal(data.price) : null,
                    extraAdultCharge: data.extraAdultCharge != null ? new client_1.Prisma.Decimal(data.extraAdultCharge) : null,
                    extraChildCharge: data.extraChildCharge != null ? new client_1.Prisma.Decimal(data.extraChildCharge) : null,
                    minStayNights: data.minStayNights ?? null,
                    maxStayNights: data.maxStayNights ?? null,
                    isClosed: data.isClosed ?? false,
                    note: data.note ?? null,
                };
                if (existing) {
                    saved.push(await tx.dateRateOverride.update({ where: { id: existing.id }, data: payload }));
                }
                else {
                    saved.push(await tx.dateRateOverride.create({ data: payload }));
                }
            }
            return saved;
        });
        return { count: results.length, overrides: results };
    }
    async deleteDateOverride(id) {
        const existing = await database_1.prisma.dateRateOverride.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Date override not found');
        await database_1.prisma.dateRateOverride.delete({ where: { id } });
        return { message: 'Date override deleted' };
    }
    // ── Cancellation Policies CRUD ────────────────────────────────
    async listCancellationPolicies(activeOnly = false) {
        return database_1.prisma.cancellationPolicy.findMany({
            where: activeOnly ? { isActive: true } : undefined,
            orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
        });
    }
    async createCancellationPolicy(data) {
        const clash = await database_1.prisma.cancellationPolicy.findUnique({ where: { name: data.name.trim() } });
        if (clash)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.CONFLICT, 'Cancellation policy name already exists');
        return database_1.prisma.$transaction(async (tx) => {
            if (data.isDefault) {
                await tx.cancellationPolicy.updateMany({ data: { isDefault: false } });
            }
            return tx.cancellationPolicy.create({
                data: {
                    name: data.name.trim(),
                    description: data.description ?? null,
                    isRefundable: data.isRefundable ?? true,
                    freeCancelHours: data.freeCancelHours ?? 24,
                    penaltyType: data.penaltyType ?? 'first_night',
                    penaltyValue: new client_1.Prisma.Decimal(data.penaltyValue ?? 0),
                    isDefault: data.isDefault ?? false,
                    isActive: data.isActive ?? true,
                },
            });
        });
    }
    async updateCancellationPolicy(id, data) {
        const existing = await database_1.prisma.cancellationPolicy.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Cancellation policy not found');
        return database_1.prisma.$transaction(async (tx) => {
            if (data.isDefault) {
                await tx.cancellationPolicy.updateMany({ where: { id: { not: id } }, data: { isDefault: false } });
            }
            return tx.cancellationPolicy.update({
                where: { id },
                data: {
                    name: data.name?.trim(),
                    description: data.description,
                    isRefundable: data.isRefundable,
                    freeCancelHours: data.freeCancelHours,
                    penaltyType: data.penaltyType,
                    penaltyValue: data.penaltyValue !== undefined ? new client_1.Prisma.Decimal(data.penaltyValue) : undefined,
                    isDefault: data.isDefault,
                    isActive: data.isActive,
                },
            });
        });
    }
    async deleteCancellationPolicy(id) {
        const existing = await database_1.prisma.cancellationPolicy.findUnique({ where: { id } });
        if (!existing)
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Cancellation policy not found');
        await database_1.prisma.cancellationPolicy.delete({ where: { id } });
        return { message: 'Cancellation policy deleted' };
    }
}
exports.PricingService = PricingService;
exports.pricingService = new PricingService();
//# sourceMappingURL=pricingService.js.map