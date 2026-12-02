import { api } from './api';
import type { ApiResponse } from './api';

export type CouponDiscountType = 'percentage' | 'fixed';

/** Admin view of a coupon (includes usage + validity metadata). */
export type Coupon = {
  id: number;
  code: string;
  title: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minBookingAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt?: string;
  _count?: { redemptions: number };
};

/** Public offer shown to guests. */
export type PublicOffer = {
  id: number;
  code: string;
  title: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minBookingAmount?: number | null;
  maxDiscount?: number | null;
  expiresAt?: string | null;
};

/** Result of validating a promo code against an amount. */
export type CouponValidationResult = {
  code: string;
  title: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  discountAmount: number;
  finalAmount: number;
};

export type CouponCreateData = {
  code: string;
  title: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minBookingAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive?: boolean;
};

export const couponService = {
  async getPublicOffers(): Promise<ApiResponse<PublicOffer[]>> {
    return api.get<ApiResponse<PublicOffer[]>>('/coupons/public');
  },

  async validateCoupon(code: string, amount: number): Promise<ApiResponse<CouponValidationResult>> {
    return api.post<ApiResponse<CouponValidationResult>>('/coupons/validate', { code, amount });
  },

  async getAllCoupons(): Promise<ApiResponse<Coupon[]>> {
    return api.get<ApiResponse<Coupon[]>>('/coupons');
  },

  async getCouponById(id: number): Promise<ApiResponse<Coupon>> {
    return api.get<ApiResponse<Coupon>>(`/coupons/${id}`);
  },

  async createCoupon(data: CouponCreateData): Promise<ApiResponse<Coupon>> {
    return api.post<ApiResponse<Coupon>>('/coupons', data);
  },

  async updateCoupon(id: number, data: Partial<CouponCreateData>): Promise<ApiResponse<Coupon>> {
    return api.put<ApiResponse<Coupon>>(`/coupons/${id}`, data);
  },

  async deleteCoupon(id: number): Promise<ApiResponse<void>> {
    return api.delete<ApiResponse<void>>(`/coupons/${id}`);
  },
};
