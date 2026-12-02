import { Request, Response } from 'express';
import { PaymentService } from '../services/paymentService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

const paymentService = new PaymentService();

export class PaymentController {
  initiatePayment = asyncHandler(async (req: Request, res: Response) => {
    const { bookingId, serviceOrderId, amount, method, returnUrl, idempotencyKey, currency } = req.body;
    const admin = (req as any).admin;
    const result = await paymentService.initiatePayment({
      bookingId: bookingId ? Number(bookingId) : undefined,
      serviceOrderId: serviceOrderId ? Number(serviceOrderId) : undefined,
      amount: Number(amount),
      method,
      returnUrl,
      idempotencyKey,
      currency,
      createdBy: admin?.name ?? admin?.email ?? undefined,
    });

    const io = req.app.get('io');
    if (io && result.method === 'cash') {
      io.emit('payment-processed', { bookingId, method: 'cash', status: 'completed' });
    }

    res.status(HttpStatus.CREATED).json(
      ApiResponse.success('Payment initiated successfully', result)
    );
  });

  verifyEsewa = asyncHandler(async (req: Request, res: Response) => {
    const encodedData = req.query.data as string || req.body.data;
    
    if (!encodedData) {
       res.status(HttpStatus.BAD_REQUEST).json(ApiResponse.error('Missing data for eSewa Verification'));
       return;
    }

    const result = await paymentService.verifyEsewa(encodedData);

    res.status(HttpStatus.OK).json(
      ApiResponse.success('eSewa payment verified', result)
    );
  });

  verifyKhalti = asyncHandler(async (req: Request, res: Response) => {
    const { pidx, purchase_order_id } = req.query;
    const result = await paymentService.verifyKhalti({ 
        pidx: pidx as string, 
        purchase_order_id: purchase_order_id as string 
    });

    res.status(HttpStatus.OK).json(
      ApiResponse.success('Khalti payment verification complete', result)
    );
  });

  refundPayment = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { reason, amount } = req.body;
    const admin = (req as any).admin;
    const result = await paymentService.refundPayment(
      Number(id),
      reason,
      amount != null ? Number(amount) : undefined,
      admin?.name ?? admin?.email ?? undefined
    );

    const io = req.app.get('io');
    if (io) {
      io.emit('payment-refunded', result);
    }

    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payment refunded successfully', result)
    );
  });

  getAllPayments = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, bookingId, serviceOrderId, status, method, startDate, endDate, type } = req.query;
    const result = await paymentService.getAllPayments({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      bookingId: bookingId ? Number(bookingId) : undefined,
      serviceOrderId: serviceOrderId ? Number(serviceOrderId) : undefined,
      status: status as string,
      method: method as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      type: type as any
    });

    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payments retrieved successfully', result)
    );
  });

  retryPayment = asyncHandler(async (req: Request, res: Response) => {
    const payment = await paymentService.retryPayment(Number(req.params.id));
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payment retry started', payment)
    );
  });

  markPaymentFailed = asyncHandler(async (req: Request, res: Response) => {
    const { reason } = req.body;
    const payment = await paymentService.markPaymentFailed(Number(req.params.id), reason || 'Marked failed by staff');
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payment marked as failed', payment)
    );
  });

  getTransactions = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, paymentId, bookingId, status } = req.query;
    const result = await paymentService.listPaymentTransactions({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      paymentId: paymentId ? Number(paymentId) : undefined,
      bookingId: bookingId ? Number(bookingId) : undefined,
      status: status as string,
    });
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payment transactions retrieved', result)
    );
  });

  reconcilePayments = asyncHandler(async (req: Request, res: Response) => {
    const { startDate, endDate } = req.query;
    const result = await paymentService.reconcilePayments({
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
    });
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Payment reconciliation complete', result)
    );
  });
}
