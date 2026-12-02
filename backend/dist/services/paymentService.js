"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const database_1 = require("../config/database");
const ApiError_1 = require("../utils/ApiError");
const constants_1 = require("../constants");
const client_1 = require("@prisma/client");
const config_1 = require("../config");
const crypto_1 = __importDefault(require("crypto"));
const refundService_1 = require("./refundService");
const financialService_1 = require("./financialService");
const isUniqueConstraintError = (error) => error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
class PaymentService {
    /**
     * Starts a payment. Records a unique transaction reference and an initiation
     * record (`payment_transactions`) so every attempt is auditable. Passing an
     * `idempotencyKey` makes the call safe to repeat without double-charging.
     */
    async initiatePayment(data) {
        if (!data.bookingId && !data.serviceOrderId) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Reference ID (Booking or Service) required');
        }
        const amountDecimal = new client_1.Prisma.Decimal(data.amount);
        const method = (data.method === 'cod' ? 'cash' : data.method);
        const currency = data.currency || 'NPR';
        const isCash = method === 'cash';
        const transactionId = isCash
            ? `CASH-${Date.now()}`
            : `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        let payment;
        let isDuplicate = false;
        try {
            payment = await database_1.prisma.payment.create({
                data: {
                    amount: amountDecimal,
                    method,
                    status: isCash ? 'completed' : 'pending',
                    kind: 'payment',
                    provider: isCash ? 'manual' : method,
                    currency,
                    reference: transactionId,
                    transactionId,
                    idempotencyKey: data.idempotencyKey,
                    paidAt: isCash ? new Date() : null,
                    createdBy: data.createdBy,
                    bookingId: data.bookingId,
                    serviceOrderId: data.serviceOrderId,
                },
            });
        }
        catch (error) {
            if (isUniqueConstraintError(error) && data.idempotencyKey) {
                const existing = await database_1.prisma.payment.findUnique({
                    where: { idempotencyKey: data.idempotencyKey },
                });
                if (!existing)
                    throw error;
                payment = existing;
                isDuplicate = true;
            }
            else {
                throw error;
            }
        }
        // Record the initiation / audit trail once per attempt.
        if (!isDuplicate) {
            await database_1.prisma.paymentTransaction.create({
                data: {
                    paymentId: payment.id,
                    bookingId: data.bookingId,
                    serviceOrderId: data.serviceOrderId,
                    reference: payment.reference ?? transactionId,
                    idempotencyKey: data.idempotencyKey,
                    provider: isCash ? 'manual' : method,
                    method,
                    amount: amountDecimal,
                    currency,
                    status: isCash ? 'success' : 'initiated',
                    attempt: 1,
                    requestPayload: { method, amount: data.amount, currency },
                },
            });
        }
        if (isCash) {
            return { payment, method: 'cash', message: 'Cash settlement confirmed' };
        }
        // Fetch booking details for online payment gateways if needed
        let bookingData = null;
        if (data.bookingId) {
            bookingData = await database_1.prisma.booking.findUnique({
                where: { id: data.bookingId },
                include: { guest: true },
            });
        }
        if (method === 'esewa') {
            const merchantCode = config_1.config.payment.esewa.merchantCode || 'EPAYTEST';
            const secretKey = config_1.config.payment.esewa.secretKey || '8gBm/:&EnhH.1/q';
            const signaturePayload = `total_amount=${data.amount},transaction_uuid=${transactionId},product_code=${merchantCode}`;
            const hash = crypto_1.default.createHmac('sha256', secretKey).update(signaturePayload).digest('base64');
            return {
                payment,
                method: 'esewa',
                paymentPayload: {
                    url: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
                    amount: data.amount,
                    tax_amount: 0,
                    total_amount: data.amount,
                    transaction_uuid: transactionId,
                    product_code: merchantCode,
                    product_service_charge: 0,
                    product_delivery_charge: 0,
                    success_url: `${data.returnUrl || 'http://localhost:5173'}/payment/success`,
                    failure_url: `${data.returnUrl || 'http://localhost:5173'}/payment/failure`,
                    signed_field_names: 'total_amount,transaction_uuid,product_code',
                    signature: hash,
                },
            };
        }
        if (method === 'khalti') {
            const secretKey = config_1.config.payment.khalti.secretKey || 'BhwIWQQADhIYSxILExMcAgFXFhcOBwAKBgAXEQ==';
            const payloadObj = {
                return_url: `${data.returnUrl || 'http://localhost:5173'}/payment/success`,
                website_url: data.returnUrl || 'http://localhost:5173',
                amount: Math.round(data.amount * 100), // Khalti dictates paisa and hates decimals
                purchase_order_id: transactionId,
                purchase_order_name: bookingData ? `Booking-${bookingData.bookingNumber}` : 'Hotel Payment',
                customer_info: {
                    name: bookingData?.guest?.firstName ? `${bookingData.guest.firstName} ${bookingData.guest.lastName}` : 'Guest',
                    email: bookingData?.guest?.email || 'guest@example.com',
                    phone: bookingData?.guest?.phone || '9800000000',
                },
            };
            try {
                const response = await fetch('https://a.khalti.com/api/v2/epayment/initiate/', {
                    method: 'POST',
                    headers: {
                        Authorization: `Key ${secretKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payloadObj),
                });
                const khaltiRes = (await response.json());
                if (!response.ok) {
                    throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Khalti Initialization Failed: ${khaltiRes.detail || 'Unknown error'}`);
                }
                return {
                    payment,
                    method: 'khalti',
                    paymentPayload: {
                        url: khaltiRes.payment_url,
                        pidx: khaltiRes.pidx,
                    },
                };
            }
            catch (err) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Khalti connection failed: ${err.message}`);
            }
        }
        throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Unsupported payment method');
    }
    async verifyEsewa(encodedData) {
        try {
            const decodedStr = Buffer.from(encodedData, 'base64').toString('utf-8');
            const payload = JSON.parse(decodedStr);
            if (payload.status !== 'COMPLETE') {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'eSewa payment not completed');
            }
            const secretKey = config_1.config.payment.esewa.secretKey || '8gBm/:&EnhH.1/q';
            // Strict eSewa v2 Signature Verification
            if (!payload.signed_field_names || !payload.signature) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid eSewa callback response structure');
            }
            const signedFieldNames = payload.signed_field_names.split(',');
            const signaturePayloadStr = signedFieldNames
                .map((field) => `${field}=${payload[field] || ''}`)
                .join(',');
            const generatedSignature = crypto_1.default
                .createHmac('sha256', secretKey)
                .update(signaturePayloadStr)
                .digest('base64');
            if (generatedSignature !== payload.signature) {
                throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Invalid cryptographic payment signature (tampering detected)');
            }
            // Webhook idempotency: already-processed callbacks are a no-op.
            const existing = await database_1.prisma.payment.findFirst({ where: { transactionId: payload.transaction_uuid } });
            if (existing && existing.status === 'completed') {
                return { success: true, message: 'eSewa Payment already verified (idempotent)' };
            }
            await this.markPaymentCompleted(payload.transaction_uuid, payload);
            return { success: true, message: 'eSewa Payment verified successfully' };
        }
        catch (error) {
            if (error instanceof ApiError_1.ApiError)
                throw error;
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'eSewa verification failed');
        }
    }
    async verifyKhalti(data) {
        const secretKey = config_1.config.payment.khalti.secretKey || 'BhwIWQQADhIYSxILExMcAgFXFhcOBwAKBgAXEQ==';
        const pidx = data.pidx;
        if (!pidx) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Missing pidx for Khalti verification');
        }
        try {
            const response = await fetch('https://a.khalti.com/api/v2/epayment/lookup/', {
                method: 'POST',
                headers: {
                    Authorization: `Key ${secretKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ pidx }),
            });
            const verifyData = (await response.json());
            if (response.ok && verifyData.status === 'Completed') {
                const targetTransactionId = verifyData.purchase_order_id || data.purchase_order_id;
                await this.markPaymentCompleted(targetTransactionId, verifyData);
                return { success: true, data: verifyData };
            }
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Khalti Payment ${verifyData.status || 'Failed'}`);
        }
        catch (err) {
            if (err instanceof ApiError_1.ApiError)
                throw err;
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, `Khalti verification failed: ${err.message}`);
        }
    }
    /**
     * Server-side completion of a payment. Idempotent and also closes the
     * matching transaction record and confirms the linked booking/order.
     */
    async markPaymentCompleted(transactionId, data) {
        if (!transactionId)
            return;
        const payment = await database_1.prisma.payment.findFirst({ where: { transactionId } });
        if (!payment)
            return;
        await database_1.prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: 'completed',
                paidAt: payment.paidAt ?? new Date(),
                verifiedAt: new Date(),
                paymentData: data,
            },
        });
        if (payment.reference) {
            await database_1.prisma.paymentTransaction.updateMany({
                where: { reference: payment.reference },
                data: { status: 'success', responsePayload: data },
            });
        }
        if (payment.bookingId) {
            await database_1.prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'confirmed' } });
        }
        if (payment.serviceOrderId) {
            await database_1.prisma.serviceOrder.update({ where: { id: payment.serviceOrderId }, data: { status: 'confirmed' } });
        }
    }
    /** Marks a payment as failed and records the reason. */
    async markPaymentFailed(paymentId, reason) {
        const payment = await database_1.prisma.payment.findUnique({ where: { id: paymentId } });
        if (!payment) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Payment not found');
        }
        const updated = await database_1.prisma.payment.update({
            where: { id: paymentId },
            data: { status: 'failed', failureReason: reason, verifiedAt: new Date() },
        });
        if (payment.reference) {
            await database_1.prisma.paymentTransaction.updateMany({
                where: { reference: payment.reference, status: { in: ['initiated', 'pending'] } },
                data: { status: 'failed', errorMessage: reason },
            });
        }
        return updated;
    }
    /** Retries a failed payment, opening a fresh audited attempt. */
    async retryPayment(paymentId) {
        const payment = await database_1.prisma.payment.findUnique({ where: { id: paymentId } });
        if (!payment) {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.NOT_FOUND, 'Payment not found');
        }
        if (payment.status !== 'failed') {
            throw new ApiError_1.ApiError(constants_1.HttpStatus.BAD_REQUEST, 'Only failed payments can be retried');
        }
        const attempt = payment.retryCount + 1;
        const reference = `${payment.reference ?? `PAY-${payment.id}`}-R${attempt}`;
        const [updated] = await database_1.prisma.$transaction([
            database_1.prisma.payment.update({
                where: { id: paymentId },
                data: { status: 'pending', retryCount: attempt, failureReason: null },
            }),
            database_1.prisma.paymentTransaction.create({
                data: {
                    paymentId: payment.id,
                    bookingId: payment.bookingId,
                    serviceOrderId: payment.serviceOrderId,
                    reference,
                    provider: payment.provider ?? payment.method,
                    method: payment.method,
                    amount: payment.amount,
                    currency: payment.currency,
                    status: 'initiated',
                    attempt,
                },
            }),
        ]);
        return updated;
    }
    /** Transaction audit history for a payment (all attempts). */
    async listPaymentTransactions(filters) {
        const { page = 1, limit = 20, paymentId, bookingId, status } = filters;
        const where = {};
        if (paymentId)
            where.paymentId = paymentId;
        if (bookingId)
            where.bookingId = bookingId;
        if (status)
            where.status = status;
        const [transactions, total] = await Promise.all([
            database_1.prisma.paymentTransaction.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            database_1.prisma.paymentTransaction.count({ where }),
        ]);
        return { transactions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
    /** Payment reconciliation against transaction records. */
    async reconcilePayments(range = {}) {
        return financialService_1.financialService.reconcilePayments(range);
    }
    /** Refund a payment; records a tracked refund and notifies the guest. */
    async refundPayment(paymentId, reason, amount, processedBy) {
        const result = await refundService_1.refundService.createRefund({
            paymentId,
            amount,
            reason,
            processedBy,
        });
        const payment = await database_1.prisma.payment.findUnique({ where: { id: paymentId } });
        return { payment, refund: result.refund, refundAmount: result.refundAmount };
    }
    async getAllPayments(filters) {
        const { page = 1, limit = 10, bookingId, serviceOrderId, status, method, startDate, endDate, type } = filters;
        const skip = (page - 1) * limit;
        const where = {};
        if (bookingId)
            where.bookingId = bookingId;
        if (serviceOrderId)
            where.serviceOrderId = serviceOrderId;
        if (status)
            where.status = status;
        if (method)
            where.method = method;
        if (type === 'booking')
            where.bookingId = { not: null };
        if (type === 'service')
            where.serviceOrderId = { not: null };
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate)
                where.createdAt.gte = startDate;
            if (endDate)
                where.createdAt.lte = endDate;
        }
        const [payments, total] = await Promise.all([
            database_1.prisma.payment.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    booking: { select: { bookingNumber: true, guest: true } },
                    serviceOrder: { select: { orderNumber: true, requestedBy: true } },
                },
            }),
            database_1.prisma.payment.count({ where }),
        ]);
        return {
            payments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}
exports.PaymentService = PaymentService;
//# sourceMappingURL=paymentService.js.map