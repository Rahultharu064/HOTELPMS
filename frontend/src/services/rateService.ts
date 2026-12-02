import { api } from './api';
import type { ApiResponse } from './api';

export type MealPlan = 'room_only' | 'breakfast' | 'half_board' | 'full_board';
export type RateAdjustmentType = 'percentage' | 'fixed_delta' | 'fixed_rate';
export type PenaltyType = 'percentage' | 'first_night' | 'fixed' | 'full';

export type CancellationPolicy = {
  id: number;
  name: string;
  description?: string | null;
  isRefundable: boolean;
  freeCancelHours: number;
  penaltyType: PenaltyType;
  penaltyValue: number | string;
  isDefault: boolean;
  isActive: boolean;
};

export type RatePlan = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  roomTypeId?: number | null;
  cancellationPolicyId?: number | null;
  mealPlan: MealPlan;
  priceAdjustmentType: RateAdjustmentType;
  priceAdjustmentValue: number | string;
  baseAdults: number;
  baseChildren: number;
  extraAdultCharge?: number | string | null;
  extraChildCharge?: number | string | null;
  minStayNights: number;
  maxStayNights?: number | null;
  earlyCheckInFee?: number | string | null;
  lateCheckOutFee?: number | string | null;
  isPublic: boolean;
  isDefault: boolean;
  isActive: boolean;
  validFrom?: string | null;
  validTo?: string | null;
  roomType?: { id: number; name: string } | null;
  cancellationPolicy?: CancellationPolicy | null;
};

export type DateRateOverride = {
  id: number;
  roomTypeId: number;
  ratePlanId?: number | null;
  date: string;
  price?: number | string | null;
  extraAdultCharge?: number | string | null;
  extraChildCharge?: number | string | null;
  minStayNights?: number | null;
  maxStayNights?: number | null;
  isClosed: boolean;
  note?: string | null;
  roomType?: { id: number; name: string };
  ratePlan?: { id: number; code: string; name: string } | null;
};

export type StayQuote = {
  roomId: number;
  roomTypeId: number;
  roomNumber: string;
  roomName: string;
  roomTypeName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  occupancy: {
    adults: number;
    children: number;
    includedAdults: number;
    includedChildren: number;
    extraAdults: number;
    extraChildren: number;
  };
  ratePlan: { id: number; code: string; name: string; mealPlan: MealPlan } | null;
  cancellationPolicy: CancellationPolicy | null;
  nightlyBreakdown: Array<{
    date: string;
    roomRate: number;
    extraPersonFee: number;
    total: number;
    overrideApplied: boolean;
    note?: string | null;
  }>;
  baseRoomTotal: number;
  extraPersonCharge: number;
  earlyCheckInRequested: boolean;
  earlyCheckInFee: number;
  lateCheckOutRequested: boolean;
  lateCheckOutFee: number;
  subtotal: number;
  serviceChargeAmount: number;
  taxAmount: number;
  preDiscountTotal: number;
  discountAmount: number;
  couponCode: string | null;
  grandTotal: number;
};

export type InventoryHold = {
  id: number;
  holdToken: string;
  roomId: number;
  ratePlanId?: number | null;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  quotedTotal: number | string;
  status: 'active' | 'converted' | 'released' | 'expired';
  expiresAt: string;
  room?: { id: number; roomNumber: string; name: string; roomType?: { name: string } };
  ratePlan?: { id: number; code: string; name: string } | null;
};

export const rateService = {
  // Public
  listPublicRatePlans: (roomTypeId?: number) =>
    api.get<ApiResponse<RatePlan[]>>(`/rates/plans${roomTypeId ? `?roomTypeId=${roomTypeId}` : ''}`),

  listPublicPolicies: () => api.get<ApiResponse<CancellationPolicy[]>>('/rates/policies'),

  quoteStay: (data: {
    roomId: number;
    checkIn: string;
    checkOut: string;
    adults?: number;
    children?: number;
    ratePlanId?: number | null;
    earlyCheckInRequested?: boolean;
    lateCheckOutRequested?: boolean;
    couponCode?: string;
    includeTaxesAndFees?: boolean;
  }) => api.post<ApiResponse<StayQuote>>('/rates/quote', data),

  createHold: (data: {
    roomId: number;
    ratePlanId?: number | null;
    checkIn: string;
    checkOut: string;
    adults?: number;
    children?: number;
    guestEmail?: string;
    existingHoldToken?: string;
    ttlMinutes?: number;
  }) => api.post<ApiResponse<{ hold: InventoryHold; quote: StayQuote }>>('/rates/holds', data),

  releaseHold: (token: string) =>
    api.delete<ApiResponse<{ released: boolean }>>(`/rates/holds/${encodeURIComponent(token)}`),

  // Admin
  listAdminRatePlans: (roomTypeId?: number) =>
    api.get<ApiResponse<RatePlan[]>>(`/rates/admin/plans${roomTypeId ? `?roomTypeId=${roomTypeId}` : ''}`),

  createRatePlan: (data: Partial<RatePlan> & { code: string; name: string }) =>
    api.post<ApiResponse<RatePlan>>('/rates/admin/plans', data),

  updateRatePlan: (id: number, data: Partial<RatePlan>) =>
    api.put<ApiResponse<RatePlan>>(`/rates/admin/plans/${id}`, data),

  deleteRatePlan: (id: number) => api.delete<ApiResponse<void>>(`/rates/admin/plans/${id}`),

  listDateOverrides: (params?: { roomTypeId?: number; ratePlanId?: number }) => {
    const q = new URLSearchParams();
    if (params?.roomTypeId) q.set('roomTypeId', String(params.roomTypeId));
    if (params?.ratePlanId) q.set('ratePlanId', String(params.ratePlanId));
    const qs = q.toString();
    return api.get<ApiResponse<DateRateOverride[]>>(`/rates/admin/overrides${qs ? `?${qs}` : ''}`);
  },

  upsertDateOverrides: (data: {
    roomTypeId: number;
    ratePlanId?: number | null;
    startDate: string;
    endDate?: string;
    price?: number | null;
    extraAdultCharge?: number | null;
    extraChildCharge?: number | null;
    minStayNights?: number | null;
    maxStayNights?: number | null;
    isClosed?: boolean;
    note?: string | null;
  }) => api.post<ApiResponse<{ count: number; overrides: DateRateOverride[] }>>('/rates/admin/overrides', data),

  deleteDateOverride: (id: number) => api.delete<ApiResponse<void>>(`/rates/admin/overrides/${id}`),

  listAdminPolicies: () => api.get<ApiResponse<CancellationPolicy[]>>('/rates/admin/policies'),

  createPolicy: (data: Partial<CancellationPolicy> & { name: string }) =>
    api.post<ApiResponse<CancellationPolicy>>('/rates/admin/policies', data),

  updatePolicy: (id: number, data: Partial<CancellationPolicy>) =>
    api.put<ApiResponse<CancellationPolicy>>(`/rates/admin/policies/${id}`, data),

  deletePolicy: (id: number) => api.delete<ApiResponse<void>>(`/rates/admin/policies/${id}`),

  listActiveHolds: () => api.get<ApiResponse<InventoryHold[]>>('/rates/admin/holds'),
};
