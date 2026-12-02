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
import { pricingService } from './pricingService';
import { inventoryLockService } from './inventoryLockService';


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
        ratePlan: true,
        cancellationPolicy: true,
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
    // 1. Idempotency check before doing any writes
    if (data.idempotencyKey) {
      const existingIdempotent = await prisma.booking.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
      });
      if (existingIdempotent) {
        return this.getBookingById(existingIdempotent.id);
      }
    }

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

    const guest = await prisma.guest.findUnique({ where: { id: finalGuestId } });
    if (!guest) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Guest not found');
    }

    // 2. Authoritative server-side pricing, occupancy, rate plan, and stay restriction validation
    const quote = await pricingService.quoteStay({
      roomId: data.roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: data.adults ?? 1,
      children: data.children ?? 0,
      ratePlanId: data.ratePlanId,
      earlyCheckInRequested: data.earlyCheckInRequested,
      lateCheckOutRequested: data.lateCheckOutRequested,
      couponCode: data.couponCode,
      includeTaxesAndFees: true,
    });

    const bookingNumber = `BKG-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    // 3. Transactional creation with InnoDB FOR UPDATE room lock + hold conversion + idempotency
    let booking;
    try {
      booking = await inventoryLockService.withLockRetry(() =>
        prisma.$transaction(
          async (tx) => {
            if (data.idempotencyKey) {
              const dup = await tx.booking.findUnique({
                where: { idempotencyKey: data.idempotencyKey },
              });
              if (dup) return dup;
            }

            // Verify hold if provided
            let validHoldId: number | null = null;
            if (data.holdToken) {
              const hold = await tx.inventoryHold.findUnique({
                where: { holdToken: data.holdToken },
              });
              if (!hold) {
                throw new ApiError(HttpStatus.BAD_REQUEST, 'Invalid inventory hold token');
              }
              if (hold.status === 'converted' && hold.bookingId) {
                const convertedBooking = await tx.booking.findUnique({ where: { id: hold.bookingId } });
                if (convertedBooking) return convertedBooking;
              }
              if (hold.status !== 'active' || hold.expiresAt <= new Date()) {
                throw new ApiError(HttpStatus.CONFLICT, 'Your checkout hold has expired. Please refresh availability.');
              }
              if (hold.roomId !== data.roomId) {
                throw new ApiError(HttpStatus.BAD_REQUEST, 'Hold token does not match selected room');
              }
              validHoldId = hold.id;
            }

            // Acquire exclusive FOR UPDATE row lock on the room and verify zero overlaps
            await inventoryLockService.assertRoomAvailableInTx(tx, {
              roomId: data.roomId,
              checkIn: checkInDate,
              checkOut: checkOutDate,
              excludeHoldToken: data.holdToken,
            });

            const newBooking = await tx.booking.create({
              data: {
                bookingNumber,
                idempotencyKey: data.idempotencyKey ?? null,
                guestId: finalGuestId!,
                roomId: data.roomId,
                ratePlanId: quote.ratePlan?.id ?? null,
                cancellationPolicyId: quote.cancellationPolicy?.id ?? null,
                holdToken: data.holdToken ?? null,
                checkIn: checkInDate,
                checkOut: checkOutDate,
                nights: quote.nights,
                adults: quote.occupancy.adults,
                children: quote.occupancy.children,
                baseRoomTotal: new Prisma.Decimal(quote.baseRoomTotal),
                extraPersonCharge: new Prisma.Decimal(quote.extraPersonCharge),
                earlyCheckInRequested: quote.earlyCheckInRequested,
                earlyCheckInFee: new Prisma.Decimal(quote.earlyCheckInFee),
                lateCheckOutRequested: quote.lateCheckOutRequested,
                lateCheckOutFee: new Prisma.Decimal(quote.lateCheckOutFee),
                serviceChargeAmount: new Prisma.Decimal(quote.serviceChargeAmount),
                taxAmount: new Prisma.Decimal(quote.taxAmount),
                totalAmount: new Prisma.Decimal(quote.grandTotal),
                pricingBreakdown: quote as unknown as Prisma.InputJsonValue,
                couponCode: quote.couponCode,
                discountAmount: new Prisma.Decimal(quote.discountAmount),
                status: data.status || 'pending',
                source: data.source || 'direct',
                specialRequests: data.specialRequests,
              },
            });

            if (validHoldId) {
              await tx.inventoryHold.update({
                where: { id: validHoldId },
                data: { status: 'converted', bookingId: newBooking.id },
              });
            }

            if (quote.couponId) {
              await tx.couponRedemption.create({
                data: {
                  couponId: quote.couponId,
                  bookingId: newBooking.id,
                  guestId: finalGuestId!,
                  amount: quote.discountAmount,
                },
              });
              await tx.coupon.update({
                where: { id: quote.couponId },
                data: { usedCount: { increment: 1 } },
              });
            }

            if (data.payment) {
              const isOnline = ['esewa', 'khalti'].includes(data.payment.method);
              await tx.payment.create({
                data: {
                  bookingId: newBooking.id,
                  amount: new Prisma.Decimal(data.payment.amount),
                  method: data.payment.method,
                  status: isOnline ? 'pending' : 'completed',
                  transactionId: data.payment.transactionId || randomUUID(),
                },
              });
            }

            await tx.bookingWorkflowLog.create({
              data: {
                bookingId: newBooking.id,
                action: 'booking_created',
                description: `Booking created (${quote.ratePlan?.name ?? 'Standard'}, ${quote.nights} night(s), total Rs. ${quote.grandTotal})`,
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
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted }
        )
      );
    } catch (err: any) {
      // Handle concurrent identical idempotencyKey inserts cleanly
      if (err?.code === 'P2002' && data.idempotencyKey) {
        const existing = await prisma.booking.findUnique({
          where: { idempotencyKey: data.idempotencyKey },
        });
        if (existing) {
          return this.getBookingById(existing.id);
        }
      }
      throw err;
    }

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
    ratePlanId?: number | null;
    checkIn?: Date | string;
    checkOut?: Date | string;
    adults?: number;
    children?: number;
    earlyCheckInRequested?: boolean;
    lateCheckOutRequested?: boolean;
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
    if (['cancelled', 'checked_out', 'no_show'].includes(booking.status)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, `Cannot modify a ${booking.status} booking`);
    }

    const targetRoomId = data.roomId ?? booking.roomId;
    const targetCheckInDate = data.checkIn ? new Date(data.checkIn) : booking.checkIn;
    const targetCheckOutDate = data.checkOut ? new Date(data.checkOut) : booking.checkOut;
    const targetAdults = data.adults ?? booking.adults;
    const targetChildren = data.children ?? booking.children;
    const targetRatePlanId = data.ratePlanId !== undefined ? data.ratePlanId : booking.ratePlanId;
    const targetEarlyCheckIn = data.earlyCheckInRequested ?? booking.earlyCheckInRequested;
    const targetLateCheckOut = data.lateCheckOutRequested ?? booking.lateCheckOutRequested;

    const quote = await pricingService.quoteStay({
      roomId: targetRoomId,
      checkIn: targetCheckInDate,
      checkOut: targetCheckOutDate,
      adults: targetAdults,
      children: targetChildren,
      ratePlanId: targetRatePlanId,
      earlyCheckInRequested: targetEarlyCheckIn,
      lateCheckOutRequested: targetLateCheckOut,
      couponCode: booking.couponCode ?? undefined,
      includeTaxesAndFees: true,
    });

    await inventoryLockService.withLockRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // Lock both old and new rooms in deterministic order to avoid deadlocks
          await inventoryLockService.lockRoomsForUpdate(tx, [booking.roomId, targetRoomId]);
          await inventoryLockService.assertRoomAvailableInTx(tx, {
            roomId: targetRoomId,
            checkIn: targetCheckInDate,
            checkOut: targetCheckOutDate,
            excludeBookingId: id,
          });

          const priceDelta = Number((quote.grandTotal - Number(booking.totalAmount)).toFixed(2));

          await tx.booking.update({
            where: { id },
            data: {
              roomId: targetRoomId,
              upgradedFromRoomId: targetRoomId !== booking.roomId ? booking.roomId : booking.upgradedFromRoomId,
              ratePlanId: quote.ratePlan?.id ?? null,
              cancellationPolicyId: quote.cancellationPolicy?.id ?? booking.cancellationPolicyId,
              checkIn: targetCheckInDate,
              checkOut: targetCheckOutDate,
              nights: quote.nights,
              adults: quote.occupancy.adults,
              children: quote.occupancy.children,
              baseRoomTotal: new Prisma.Decimal(quote.baseRoomTotal),
              extraPersonCharge: new Prisma.Decimal(quote.extraPersonCharge),
              earlyCheckInRequested: quote.earlyCheckInRequested,
              earlyCheckInFee: new Prisma.Decimal(quote.earlyCheckInFee),
              lateCheckOutRequested: quote.lateCheckOutRequested,
              lateCheckOutFee: new Prisma.Decimal(quote.lateCheckOutFee),
              serviceChargeAmount: new Prisma.Decimal(quote.serviceChargeAmount),
              taxAmount: new Prisma.Decimal(quote.taxAmount),
              discountAmount: new Prisma.Decimal(quote.discountAmount),
              totalAmount: new Prisma.Decimal(quote.grandTotal),
              pricingBreakdown: quote as unknown as Prisma.InputJsonValue,
              specialRequests: data.specialRequests,
            },
          });

          if (targetRoomId !== booking.roomId && booking.status === 'checked_in') {
            await tx.room.update({ where: { id: booking.roomId }, data: { status: 'cleaning' } });
            await tx.room.update({ where: { id: targetRoomId }, data: { status: 'occupied' } });
          }

          await tx.bookingWorkflowLog.create({
            data: {
              bookingId: id,
              action: 'booking_updated',
              description: `Reservation modified (new total Rs. ${quote.grandTotal}, delta ${
                priceDelta >= 0 ? '+' : ''
              }Rs. ${priceDelta})`,
              performedBy: userId ? `user_${userId}` : 'system',
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted }
      )
    );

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
   * Room Upgrade / Room Change with transactional room-pair locking and price delta calculation.
   */
  async changeOrUpgradeRoom(
    id: number,
    input: {
      newRoomId: number;
      ratePlanId?: number | null;
      reason?: string;
      waivePriceDelta?: boolean;
    },
    userId?: number
  ) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { room: { include: { roomType: true } } },
    });
    if (!booking) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Booking not found');
    }
    if (['cancelled', 'checked_out', 'no_show'].includes(booking.status)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, `Cannot change room for a ${booking.status} booking`);
    }
    if (input.newRoomId === booking.roomId) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Booking is already assigned to this room');
    }

    const quote = await pricingService.quoteStay({
      roomId: input.newRoomId,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      adults: booking.adults,
      children: booking.children,
      ratePlanId: input.ratePlanId !== undefined ? input.ratePlanId : booking.ratePlanId,
      earlyCheckInRequested: booking.earlyCheckInRequested,
      lateCheckOutRequested: booking.lateCheckOutRequested,
      couponCode: booking.couponCode ?? undefined,
      includeTaxesAndFees: true,
    });

    const previousTotal = Number(booking.totalAmount);
    const nextTotal = input.waivePriceDelta ? previousTotal : quote.grandTotal;
    const priceDelta = Number((nextTotal - previousTotal).toFixed(2));

    await inventoryLockService.withLockRetry(() =>
      prisma.$transaction(
        async (tx) => {
          await inventoryLockService.lockRoomsForUpdate(tx, [booking.roomId, input.newRoomId]);
          await inventoryLockService.assertRoomAvailableInTx(tx, {
            roomId: input.newRoomId,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            excludeBookingId: id,
          });

          await tx.booking.update({
            where: { id },
            data: {
              roomId: input.newRoomId,
              upgradedFromRoomId: booking.roomId,
              ratePlanId: quote.ratePlan?.id ?? booking.ratePlanId,
              baseRoomTotal: new Prisma.Decimal(quote.baseRoomTotal),
              extraPersonCharge: new Prisma.Decimal(quote.extraPersonCharge),
              serviceChargeAmount: new Prisma.Decimal(quote.serviceChargeAmount),
              taxAmount: new Prisma.Decimal(quote.taxAmount),
              totalAmount: new Prisma.Decimal(nextTotal),
              pricingBreakdown: quote as unknown as Prisma.InputJsonValue,
            },
          });

          if (booking.status === 'checked_in') {
            await tx.room.update({ where: { id: booking.roomId }, data: { status: 'cleaning' } });
            await tx.room.update({ where: { id: input.newRoomId }, data: { status: 'occupied' } });
          }

          await tx.bookingWorkflowLog.create({
            data: {
              bookingId: id,
              action: 'room_changed',
              description: `Room changed from #${booking.room.roomNumber} to #${quote.roomNumber} (${
                input.waivePriceDelta ? 'complimentary upgrade, delta waived' : `delta Rs. ${priceDelta}`
              })${input.reason ? ` — ${input.reason}` : ''}`,
              performedBy: userId ? `user_${userId}` : 'staff',
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted }
      )
    );

    const updated = await this.getBookingById(id);
    if (updated.guest?.email) {
      sendBookingModifiedEmail(updated.guest.email, updated).catch((err) => {
        console.error('[RoomUpgradeEmailError]:', err);
      });
    }

    return { booking: updated, priceDelta, waived: Boolean(input.waivePriceDelta) };
  }

  async previewCancellation(id: number) {
    return pricingService.computeCancellationOutcome(id);
  }

  /**
   * Cancel a booking using its CancellationPolicy, computing any cancellation penalty
   * and refunding eligible completed online payments minus the penalty.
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

    const outcome = await pricingService.computeCancellationOutcome(id);
    const refundablePayments = booking.payments.filter(
      (p) => p.status === 'completed' && ['esewa', 'khalti'].includes(p.method)
    );
    const onlinePaid = refundablePayments.reduce((sum, p) => sum + Number(p.amount), 0);
    const refundAmount = Math.max(
      0,
      Math.min(onlinePaid, outcome.refundableAmount)
    );

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id },
        data: {
          status: 'cancelled',
          cancellationPenalty: new Prisma.Decimal(outcome.penaltyAmount),
          cancelledAt: new Date(),
          cancellationReason: reason ?? null,
        },
      });

      if (refundablePayments.length > 0 && refundAmount > 0) {
        if (refundAmount >= onlinePaid) {
          await tx.payment.updateMany({
            where: { id: { in: refundablePayments.map((p) => p.id) } },
            data: { status: 'refunded' },
          });
        }
        await tx.refund.create({
          data: {
            paymentId: refundablePayments[0].id,
            bookingId: id,
            amount: new Prisma.Decimal(refundAmount),
            reason: reason || `Booking cancelled (${outcome.policy?.name || 'Policy applied'})`,
            method: refundablePayments[0].method,
            status: 'completed',
            reference: `REF-CXL-${id}-${Date.now()}`,
            processedBy: userId ? `user_${userId}` : 'system',
            processedAt: new Date(),
          },
        });
      }

      await tx.bookingWorkflowLog.create({
        data: {
          bookingId: id,
          action: 'booking_cancelled',
          description: `${reason ? `Booking cancelled: ${reason}` : 'Booking cancelled'} (Penalty: Rs. ${
            outcome.penaltyAmount
          }, Refund: Rs. ${refundAmount})`,
          performedBy: userId ? `user_${userId}` : 'guest',
        },
      });

      await tx.room.update({
        where: { id: booking.roomId },
        data: { status: 'available' },
      });
    });

    const finalBooking = await this.getBookingById(id);

    // Notify guest — non-blocking
    if (finalBooking.guest?.email) {
      sendBookingCancellationEmail(finalBooking.guest.email, finalBooking, refundAmount).catch(
        (err) => console.error('[BookingCancellationEmailError]:', err)
      );
    }

    return {
      booking: finalBooking,
      refundAmount,
      penaltyAmount: outcome.penaltyAmount,
      isFreeCancellation: outcome.isFreeCancellation,
    };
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
