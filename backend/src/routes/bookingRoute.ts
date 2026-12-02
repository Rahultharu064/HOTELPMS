import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { validate } from '../middlewares/validateMiddleware';
import {
  createBookingSchema,
  updateBookingSchema,
  changeRoomSchema,
  getBookingsSchema,
  updateBookingStatusSchema,
  cancelBookingSchema,
} from '../validation/bookingValidation';

const router = Router();
const bookingController = new BookingController();

// Get booking statistics
router.get('/statistics', bookingController.getBookingStatistics);

// Get all bookings with filters
router.get(
  '/',
  validate(getBookingsSchema),
  bookingController.getAllBookings
);

// Get booking by ID
router.get('/:id', bookingController.getBookingById);

// Create booking
router.post(
  '/',
  validate(createBookingSchema),
  bookingController.createBooking
);

// Update booking
router.put(
  '/:id',
  validate(updateBookingSchema),
  bookingController.updateBooking
);

// Update booking status
router.patch(
  '/:id/status',
  validate(updateBookingStatusSchema),
  bookingController.updateBookingStatus
);

// Cancel booking (applies policy penalty & refunds eligible online payments)
router.post(
  '/:id/cancel',
  validate(cancelBookingSchema),
  bookingController.cancelBooking
);

// Preview cancellation penalty & refundable amount
router.post(
  '/:id/cancellation-preview',
  bookingController.previewCancellation
);

// Room upgrade / room change
router.post(
  '/:id/change-room',
  validate(changeRoomSchema),
  bookingController.changeOrUpgradeRoom
);

export default router;
