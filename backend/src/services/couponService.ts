import { prisma } from '../config/database';
import { Prisma, Coupon } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';

export interface DiscountResult {
  coupon: Coupon;
  discountAmount: number;
  finalAmount: number;
}

export class CouponService {
  /**
   * Compute the discount for a given base amount using a coupon's rules.
   */
  private computeDiscount(coupon: Coupon, amount: number): number {
    const value = Number(coupon.discountValue);
    let discount = 0;

    if (coupon.discountType === 'percentage') {
      discount = (amount * value) / 100;
      if (coupon.maxDiscount != null) {
        discount = Math.min(discount, Number(coupon.maxDiscount));
      }
    } else {
      discount = value;
    }

    // Never discount more than the amount itself
    discount = Math.min(discount, amount);
    return Math.round(discount * 100) / 100;
  }

  /**
   * Validate a coupon code against an order amount and return the discount.
   * Throws ApiError for any invalid/expired/ineligible coupon.
   */
  async validateCoupon(code: string, amount: number): Promise<DiscountResult> {
    const normalized = code.trim().toUpperCase();

    const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });

    if (!coupon || !coupon.isActive) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This coupon code is not valid');
    }

    const now = new Date();
    if (coupon.startsAt && coupon.startsAt > now) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This coupon is not active yet');
    }
    if (coupon.expiresAt && coupon.expiresAt < now) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This coupon has expired');
    }
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This coupon has reached its usage limit');
    }
    if (coupon.minBookingAmount != null && amount < Number(coupon.minBookingAmount)) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Minimum booking amount of Rs. ${Number(coupon.minBookingAmount).toLocaleString()} required for this coupon`
      );
    }

    const discountAmount = this.computeDiscount(coupon, amount);
    if (discountAmount <= 0) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This coupon does not apply to this booking');
    }

    return {
      coupon,
      discountAmount,
      finalAmount: Math.max(amount - discountAmount, 0),
    };
  }

  async getPublicOffers() {
    const now = new Date();
    return await prisma.coupon.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
        ],
      },
      select: {
        id: true,
        code: true,
        title: true,
        description: true,
        discountType: true,
        discountValue: true,
        minBookingAmount: true,
        maxDiscount: true,
        expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllCoupons() {
    return await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { redemptions: true } },
      },
    });
  }

  async getCouponById(id: number) {
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        redemptions: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!coupon) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Coupon not found');
    }
    return coupon;
  }

  async createCoupon(data: {
    code: string;
    title?: string;
    description?: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    minBookingAmount?: number;
    maxDiscount?: number;
    usageLimit?: number;
    startsAt?: string;
    expiresAt?: string;
    isActive?: boolean;
  }) {
    const code = data.code.trim().toUpperCase();

    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      throw new ApiError(HttpStatus.CONFLICT, 'A coupon with this code already exists');
    }

    return await prisma.coupon.create({
      data: {
        code,
        title: data.title,
        description: data.description,
        discountType: data.discountType,
        discountValue: new Prisma.Decimal(data.discountValue),
        minBookingAmount:
          data.minBookingAmount != null ? new Prisma.Decimal(data.minBookingAmount) : null,
        maxDiscount: data.maxDiscount != null ? new Prisma.Decimal(data.maxDiscount) : null,
        usageLimit: data.usageLimit ?? null,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: data.isActive ?? true,
      },
    });
  }

  async updateCoupon(id: number, data: Partial<{
    code: string;
    title: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    minBookingAmount: number | null;
    maxDiscount: number | null;
    usageLimit: number | null;
    startsAt: string | null;
    expiresAt: string | null;
    isActive: boolean;
  }>) {
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Coupon not found');
    }

    if (data.code) {
      const code = data.code.trim().toUpperCase();
      const duplicate = await prisma.coupon.findFirst({
        where: { code, id: { not: id } },
      });
      if (duplicate) {
        throw new ApiError(HttpStatus.CONFLICT, 'A coupon with this code already exists');
      }
    }

    const updateData: Prisma.CouponUpdateInput = {};
    if (data.code !== undefined) updateData.code = data.code.trim().toUpperCase();
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.discountType !== undefined) updateData.discountType = data.discountType;
    if (data.discountValue !== undefined) updateData.discountValue = new Prisma.Decimal(data.discountValue);
    if (data.minBookingAmount !== undefined)
      updateData.minBookingAmount =
        data.minBookingAmount != null ? new Prisma.Decimal(data.minBookingAmount) : null;
    if (data.maxDiscount !== undefined)
      updateData.maxDiscount = data.maxDiscount != null ? new Prisma.Decimal(data.maxDiscount) : null;
    if (data.usageLimit !== undefined) updateData.usageLimit = data.usageLimit;
    if (data.startsAt !== undefined) updateData.startsAt = data.startsAt ? new Date(data.startsAt) : null;
    if (data.expiresAt !== undefined) updateData.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    return await prisma.coupon.update({ where: { id }, data: updateData });
  }

  async deleteCoupon(id: number) {
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Coupon not found');
    }
    await prisma.coupon.delete({ where: { id } });
    return { id };
  }
}
