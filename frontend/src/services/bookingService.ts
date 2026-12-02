import { api } from './api';
import type { ApiResponse } from './api';

export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show';
export type PaymentMethod = 'cash' | 'esewa' | 'khalti';

export type Booking = {
  id: number;
  bookingNumber: string;
  idempotencyKey?: string | null;
  guestId: number;
  roomId: number;
  upgradedFromRoomId?: number | null;
  ratePlanId?: number | null;
  cancellationPolicyId?: number | null;
  checkIn: string;
  checkOut: string;
  nights?: number;
  totalAmount: number;
  baseRoomTotal?: number;
  extraPersonCharge?: number;
  earlyCheckInRequested?: boolean;
  earlyCheckInFee?: number;
  lateCheckOutRequested?: boolean;
  lateCheckOutFee?: number;
  serviceChargeAmount?: number;
  taxAmount?: number;
  discountAmount?: number;
  cancellationPenalty?: number;
  status: BookingStatus;
  adults: number;
  children: number;
  specialRequests?: string;
  guest?: any;
  room?: any;
  ratePlan?: any;
  cancellationPolicy?: any;
  createdAt: string;
  updatedAt: string;
};

export type BookingCreateData = {
  idempotencyKey?: string;
  holdToken?: string;
  ratePlanId?: number | null;
  earlyCheckInRequested?: boolean;
  lateCheckOutRequested?: boolean;
  guestId?: number;
  guestDetails?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    nationality?: string;
    idType?: string;
    idNumber?: string;
    idProofImage?: string;
  };
  roomId: number;
  checkIn: string;
  checkOut: string;
  adults?: number;
  children?: number;
  specialRequests?: string;
  couponCode?: string;
  payment?: {
    amount: number;
    method: PaymentMethod;
    transactionId?: string;
  };
};

export const bookingService = {
  async getAllBookings(params?: any): Promise<ApiResponse<{ bookings: Booking[]; pagination: any }>> {
    return api.get<ApiResponse<{ bookings: Booking[]; pagination: any }>>('/bookings', { params });
  },

  async getBookingById(id: number): Promise<ApiResponse<Booking>> {
    return api.get<ApiResponse<Booking>>(`/bookings/${id}`);
  },

  async createBooking(data: BookingCreateData): Promise<ApiResponse<Booking>> {
    return api.post<ApiResponse<Booking>>('/bookings', data);
  },

  async updateBooking(
    id: number,
    data: Partial<BookingCreateData>
  ): Promise<ApiResponse<Booking>> {
    return api.put<ApiResponse<Booking>>(`/bookings/${id}`, data);
  },

  async changeRoom(
    id: number,
    data: {
      newRoomId: number;
      ratePlanId?: number | null;
      reason?: string;
      waivePriceDelta?: boolean;
    }
  ): Promise<ApiResponse<{ booking: Booking; priceDelta: number; waived: boolean }>> {
    return api.post<ApiResponse<{ booking: Booking; priceDelta: number; waived: boolean }>>(
      `/bookings/${id}/change-room`,
      data
    );
  },

  async previewCancellation(id: number): Promise<
    ApiResponse<{
      bookingId: number;
      bookingNumber: string;
      totalAmount: number;
      completedPaid: number;
      hoursUntilCheckIn: number;
      isFreeCancellation: boolean;
      penaltyAmount: number;
      refundableAmount: number;
      policy: any;
    }>
  > {
    return api.post(`/bookings/${id}/cancellation-preview`, {});
  },

  async updateBookingStatus(id: number, status: BookingStatus): Promise<ApiResponse<Booking>> {
    return api.patch<ApiResponse<Booking>>(`/bookings/${id}/status`, { status });
  },

  async cancelBooking(
    id: number,
    reason?: string
  ): Promise<ApiResponse<{ booking: Booking; refundAmount: number; penaltyAmount?: number; isFreeCancellation?: boolean }>> {
    return api.post(`/bookings/${id}/cancel`, { reason });
  },

  async getStatistics(): Promise<ApiResponse<any>> {
    return api.get<ApiResponse<any>>('/bookings/statistics');
  },
};
