"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const paymentService_1 = require("../services/paymentService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
const paymentService = new paymentService_1.PaymentService();
class PaymentController {
    initiatePayment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { bookingId, serviceOrderId, amount, method, returnUrl, idempotencyKey, currency } = req.body;
        const admin = req.admin;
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
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Payment initiated successfully', result));
    });
    verifyEsewa = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const encodedData = req.query.data || req.body.data;
        if (!encodedData) {
            res.status(constants_1.HttpStatus.BAD_REQUEST).json(ApiResponse_1.ApiResponse.error('Missing data for eSewa Verification'));
            return;
        }
        const result = await paymentService.verifyEsewa(encodedData);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('eSewa payment verified', result));
    });
    verifyKhalti = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { pidx, purchase_order_id } = req.query;
        const result = await paymentService.verifyKhalti({
            pidx: pidx,
            purchase_order_id: purchase_order_id
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Khalti payment verification complete', result));
    });
    refundPayment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { id } = req.params;
        const { reason, amount } = req.body;
        const admin = req.admin;
        const result = await paymentService.refundPayment(Number(id), reason, amount != null ? Number(amount) : undefined, admin?.name ?? admin?.email ?? undefined);
        const io = req.app.get('io');
        if (io) {
            io.emit('payment-refunded', result);
        }
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payment refunded successfully', result));
    });
    getAllPayments = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, bookingId, serviceOrderId, status, method, startDate, endDate, type } = req.query;
        const result = await paymentService.getAllPayments({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            bookingId: bookingId ? Number(bookingId) : undefined,
            serviceOrderId: serviceOrderId ? Number(serviceOrderId) : undefined,
            status: status,
            method: method,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            type: type
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payments retrieved successfully', result));
    });
    retryPayment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const payment = await paymentService.retryPayment(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payment retry started', payment));
    });
    markPaymentFailed = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { reason } = req.body;
        const payment = await paymentService.markPaymentFailed(Number(req.params.id), reason || 'Marked failed by staff');
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payment marked as failed', payment));
    });
    getTransactions = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, paymentId, bookingId, status } = req.query;
        const result = await paymentService.listPaymentTransactions({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            paymentId: paymentId ? Number(paymentId) : undefined,
            bookingId: bookingId ? Number(bookingId) : undefined,
            status: status,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payment transactions retrieved', result));
    });
    reconcilePayments = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { startDate, endDate } = req.query;
        const result = await paymentService.reconcilePayments({
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Payment reconciliation complete', result));
    });
}
exports.PaymentController = PaymentController;
//# sourceMappingURL=paymentController.js.map