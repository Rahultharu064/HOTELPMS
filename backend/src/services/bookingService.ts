import { prisma } from '../config/database';
import { Prisma, BookingStatus, PaymentMethod } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { HttpStatus } from '../constants';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { encryptFile, validateBase64Image } from '../utils/security';
import { sendBookingConfirmationEmail, sendGuestWelcomeEmail, sendBookingCancellationEmail, sendBookingModifiedEmail } from '../utils/mail';
import { sendBookingConfirmationWhatsApp } from './whatsappService';
import { CouponService } from './couponService';
import { journeyService } from './journeyService';


export class BookingService {
  private couponService = new CouponService();

  async getAllBookings(filters: {
    page?: number;
    limit?: number;
    status?: BookingStatus;
    guestId?: number;
    roomId?: number;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }) {
    const {
      page = 1,
      limit = 10,
      status,
      guestId,
      roomId,
      startDate,
      endDate,
      search,
    } = filters;

    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (guestId) {
      where.guestId = guestId;
    }

    if (roomId) {
      where.roomId = roomId;
    }

    if (startDate && endDate) {
      where.OR = [
        {
          checkIn: {
            gte: startDate,
            lte: endDate,
          },
        },
        {
          checkOut: {
            gte: startDate,
            lte: endDate,
          },
        },
        {
          checkIn: { lte: startDate },
          checkOut: { gte: endDate },
        },
      ];
    } else if (startDate) {
      where.checkIn = { gte: startDate };
    } else if (endDate) {
      where.checkOut = { lte: endDate };
    }

    if (search) {
      where.OR = [
        { bookingNumber: { contains: search } },
        { guest: { firstName: { contains: search } } },
        { guest: { lastName: { contains: search } } },
        { guest: { email: { contains: search } } },
        { guest: { phone: { contains: search } } },
      ];
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          guest: true,
          room: {
            include: {
              roomType: true,
            },
          },
          payments: true,
        },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getBookingById(id: number) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        guest: true,
        room: {
          include: {
            roomType: true,
            images: {
              where: { isPrimary: true },
            },
          },
        },
        payments: true,
        workflowLogs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    return booking;
  }

  async createBooking(data: {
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
    checkIn: Date | string;
    checkOut: Date | string;
    adults?: number;
    children?: number;
    status?: BookingStatus;
    source?: any;
    specialRequests?: string;
    couponCode?: string;
    payment?: {
      amount: number;
      method: PaymentMethod;
      transactionId?: string;
    };
  }, userId?: number) {
    const checkInDate = new Date(data.checkIn);
    const checkOutDate = new Date(data.checkOut);

    let finalGuestId = data.guestId;

    // Handle guest creation/finding if no guestId provided
    if (!finalGuestId && data.guestDetails) {
      let idProofImagePath;
      if (data.guestDetails.idProofImage) {
        const validation = validateBase64Image(data.guestDetails.idProofImage);
        if (validation.isValid && validation.buffer) {
          try {
            const ext = (validation.mimeType?.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
            // Encrypt document before saving to disk
            const encryptedBuffer = encryptFile(validation.buffer);
            const fileName = `id_proof_${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}.enc`;
            const uploadDir = path.join(process.cwd(), 'uploads');
            if (!fs.existsSync(uploadDir)) {
              fs.mkdirSync(uploadDir, { recursive: true });
            }
            const uploadPath = path.join(uploadDir, fileName);
            fs.writeFileSync(uploadPath, encryptedBuffer);
            idProofImagePath = `/uploads/${fileName}`;
          } catch (err) {
            console.error('Error encrypting and saving id proof:', err);
            throw new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, 'Failed to process sensitive identification document securely.');
          }
        } else if (data.guestDetails.idProofImage) {
          throw new ApiError(HttpStatus.BAD_REQUEST, validation.error || 'Invalid identification document format.');
        }
      }

      const existingGuest = await prisma.guest.findFirst({
        where: {
          OR: [
            { email: data.guestDetails.email },
            { phone: data.guestDetails.phone }
          ]
        }
      });

      if (existingGuest) {
        finalGuestId = existingGuest.id;
        if (data.guestDetails.idType || data.guestDetails.idNumber || idProofImagePath) {
          await prisma.guest.update({
            where: { id: existingGuest.id },
            data: {
              idType: (data.guestDetails.idType as any) || existingGuest.idType,
              idNumber: data.guestDetails.idNumber || existingGuest.idNumber,
              idProofImage: idProofImagePath || existingGuest.idProofImage,
            }
          });
        }
      } else {
        const newGuest = await prisma.guest.create({
          data: {
            firstName: data.guestDetails.firstName,
            lastName: data.guestDetails.lastName,
            email: data.guestDetails.email,
            phone: data.guestDetails.phone,
            country: data.guestDetails.nationality,
            idType: data.guestDetails.idType as any,
            idNumber: data.guestDetails.idNumber,
            idProofImage: idProofImagePath,
          }
        });

        sendGuestWelcomeEmail(newGuest.email, newGuest.firstName || 'Guest').catch((err) => {
          console.error('[WelcomeEmailError]:', err);
        });

        finalGuestId = newGuest.id;
      }
    }

    if (!finalGuestId) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Guest information is required');
    }

    // Check if guest exists (double check)
    const guest = await prisma.guest.findUnique({ where: { id: finalGuestId } });
    if (!guest) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');
    }

    const room = await prisma.room.findUnique({
      where: { id: data.roomId },
      include: { roomType: true },
    });

    if (!room) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Room not found');
    }

    if (['maintenance', 'out_of_service'].includes(room.status)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, `Room is currently under ${room.status}`);
    }

    const totalPersons = (data.adults || 1) + (data.children || 0);
    if (room.capacity < totalPersons) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Room capacity exceeded');
    }

    // Check availability
    const conflictingBookings = await prisma.booking.findMany({
      where: {
        roomId: data.roomId,
        status: { not: 'cancelled' },
        AND: [
          { checkIn: { lt: checkOutDate } },
          { checkOut: { gt: checkInDate } },
        ],
      },
    });

    if (conflictingBookings.length > 0) {
      throw new ApiError(HttpStatus.CONFLICT, 'Room is not available for requested dates');
    }

    // Calculate total amount
    const nights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalAmount = Number(room.basePrice) * nights;

    // Apply coupon / promo code if provided
    let discountAmount = 0;
    let finalTotalAmount = totalAmount;
    let appliedCouponCode: string | null = null;
    let appliedCouponId: number | null = null;

    if (data.couponCode) {
      const result = await this.couponService.validateCoupon(data.couponCode, totalAmount);
      discountAmount = result.discountAmount;
      finalTotalAmount = result.finalAmount;
      appliedCouponCode = result.coupon.code;
      appliedCouponId = result.coupon.id;
    }

    // Generate unique booking number
    const bookingNumber = `BKG-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const booking = await prisma.$transaction(async (tx) => {
      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          bookingNumber,
          guestId: finalGuestId!,
          roomId: data.roomId,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          adults: data.adults || 1,
          children: data.children || 0,
          totalAmount: finalTotalAmount,
          couponCode: appliedCouponCode,
          discountAmount,
          status: data.status || 'pending',
          source: data.source || 'direct',
          specialRequests: data.specialRequests,
        },
      });

      // Record coupon redemption + bump usage counter
      if (appliedCouponId) {
        await tx.couponRedemption.create({
          data: {
            couponId: appliedCouponId,
            bookingId: newBooking.id,
            guestId: finalGuestId!,
            amount: discountAmount,
          },
        });
        await tx.coupon.update({
          where: { id: appliedCouponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      // Process payment if provided
      if (data.payment) {
        const isOnline = ['esewa', 'khalti'].includes(data.payment.method);
        await tx.payment.create({
          data: {
            bookingId: newBooking.id,
            amount: data.payment.amount,
            method: data.payment.method,
            status: isOnline ? 'pending' : 'completed',
            transactionId: data.payment.transactionId || randomUUID(),
          },
        });
      }

      // Add workflow log
      await tx.bookingWorkflowLog.create({
        data: {
          bookingId: newBooking.id,
          action: 'booking_created',
          description: 'Booking created',
          performedBy: userId ? `user_${userId}` : 'system',
        },
      });

      const today = new Date();
      if (checkInDate <= today && checkOutDate > today) {
        await tx.room.update({
          where: { id: data.roomId },
          data: { status: 'reserved' },
        });
      }

      return newBooking;
    });

    const finalBooking = await this.getBookingById(booking.id);

    // Send confirmation email — non-blocking
    if (finalBooking.guest.email) {
      sendBookingConfirmationEmail(finalBooking.guest.email, finalBooking).catch((err) => {
        console.error('[BookingConfirmationEmailError]:', err);
      });
    }

    // Send WhatsApp confirmation — non-blocking (no-op unless configured)
    if (finalBooking.guest.phone) {
      sendBookingConfirmationWhatsApp(finalBooking).catch((err) => {
        console.error('[BookingConfirmationWhatsAppError]:', err);
      });
    }

    // Record booking confirmation in Guest Journey log — non-blocking
    journeyService
      .triggerBookingStage(finalBooking.id, 'booking_confirmed', {
        alreadySentExternal: Boolean(finalBooking.guest.email),
      })
      .catch((err) => {
        console.error('[JourneyBookingConfirmedError]:', err);
      });

    return finalBooking;

  }

  async updateBooking(id: number, data: {
    roomId?: number;
    checkIn?: Date | string;
    checkOut?: Date | string;
    adults?: number;
    children?: number;
    specialRequests?: string;
  }, userId?: number) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        room: { include: { roomType: true } },
      },
    });

    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    const targetCheckInDate = data.checkIn ? new Date(data.checkIn) : booking.checkIn;
    const targetCheckOutDate = data.checkOut ? new Date(data.checkOut) : booking.checkOut;

    // Checking dates/room changes availability
    if (data.roomId || data.checkIn || data.checkOut) {
      const targetRoomId = data.roomId || booking.roomId;

      const conflictingBookings = await prisma.booking.findMany({
        where: {
          roomId: targetRoomId,
          id: { not: id },
          status: { not: 'cancelled' },
          AND: [
            { checkIn: { lt: targetCheckOutDate } },
            { checkOut: { gt: targetCheckInDate } },
          ],
        },
      });

      if (conflictingBookings.length > 0) {
        throw new ApiError(HttpStatus.CONFLICT, 'Room is not available for requested dates');
      }
    }

    await prisma.$transaction(async (tx) => {
      let totalAmount = booking.totalAmount;
      if (data.roomId || data.checkIn || data.checkOut) {
        const targetRoomId = data.roomId || booking.roomId;

        const room = await tx.room.findUnique({
          where: { id: targetRoomId },
        });

        const nights = Math.ceil(
          (targetCheckOutDate.getTime() - targetCheckInDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        totalAmount = new Prisma.Decimal(Number(room!.basePrice) * nights);
      }

      const res = await tx.booking.update({
        where: { id },
        data: {
          roomId: data.roomId,
          checkIn: targetCheckInDate,
          checkOut: targetCheckOutDate,
          adults: data.adults,
          children: data.children,
          totalAmount: totalAmount,
          specialRequests: data.specialRequests,
        },
      });

      await tx.bookingWorkflowLog.create({
        data: {
          bookingId: id,
          action: 'booking_updated',
          description: 'Booking details updated',
          performedBy: userId ? `user_${userId}` : 'system',
        },
      });

      return res;
    });

    const updatedBooking = await this.getBookingById(id);

    // Notify guest of the change — non-blocking
    if (updatedBooking.guest?.email) {
      sendBookingModifiedEmail(updatedBooking.guest.email, updatedBooking).catch((err) => {
        console.error('[BookingModifiedEmailError]:', err);
      });
    }

    return updatedBooking;
  }

  /**
   * Cancel a booking and refund any completed online payment.
   * Returns the cancelled booking plus the refunded amount (if any).
   */
  async cancelBooking(id: number, reason?: string, userId?: number) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { payments: true },
    });

    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    if (booking.status === 'cancelled') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'This booking is already cancelled');
    }

    if (['checked_in', 'checked_out'].includes(booking.status)) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'Bookings that are already checked in cannot be cancelled'
      );
    }

    // Identify refundable completed online payments
    const refundablePayments = booking.payments.filter(
      (p) => p.status === 'completed' && ['esewa', 'khalti'].includes(p.method)
    );
    const refundAmount = refundablePayments.reduce((sum, p) => sum + Number(p.amount), 0);

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id },
        data: { status: 'cancelled' },
      });

      // Mark online payments as refunded
      if (refundablePayments.length > 0) {
        await tx.payment.updateMany({
          where: { id: { in: refundablePayments.map((p) => p.id) } },
          data: { status: 'refunded' },
        });
      }

      await tx.bookingWorkflowLog.create({
        data: {
          bookingId: id,
          action: 'booking_cancelled',
          description: reason
            ? `Booking cancelled: ${reason}`
            : 'Booking cancelled',
          performedBy: userId ? `user_${userId}` : 'guest',
        },
      });

      // Free up the room for housekeeping
      await tx.room.update({
        where: { id: booking.roomId },
        data: { status: 'cleaning' },
      });
    });

    const finalBooking = await this.getBookingById(id);

    // Notify guest — non-blocking
    if (finalBooking.guest?.email) {
      sendBookingCancellationEmail(finalBooking.guest.email, finalBooking, refundAmount).catch(
        (err) => console.error('[BookingCancellationEmailError]:', err)
      );
    }

    return { booking: finalBooking, refundAmount };
  }

  async updateBookingStatus(id: number, status: BookingStatus, userId?: number) {
    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id },
        data: { status },
      });

      await tx.bookingWorkflowLog.create({
        data: {
          bookingId: id,
          action: 'status_changed',
          description: `Status changed to ${status}`,
          performedBy: userId ? `user_${userId}` : 'system',
        },
      });

      // Update room status based on booking status
      if (status === 'checked_in') {
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'occupied' },
        });
      } else if (status === 'checked_out' || status === 'cancelled') {
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'cleaning' }, // or available depending on logic
        });
      }
    });

    return await this.getBookingById(id);
  }

  async getBookingStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      pendingBookings,
      activeStays,
      todayCheckIns,
      todayCheckOuts,
      revenue,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'pending' } }),
      prisma.booking.count({ where: { status: 'checked_in' } }),
      prisma.booking.count({
        where: {
          checkIn: {
            gte: today,
            lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.booking.count({
        where: {
          checkOut: {
            gte: today,
            lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.payment.aggregate({
        where: { status: 'completed' },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalBookings,
      pendingBookings,
      activeStays,
      todayCheckIns,
      todayCheckOuts,
      totalRevenue: revenue._sum.amount || 0,
    };
  }
}
