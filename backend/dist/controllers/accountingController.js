"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountingController = exports.AccountingController = void 0;
const refundService_1 = require("../services/refundService");
const depositService_1 = require("../services/depositService");
const taxService_1 = require("../services/taxService");
const invoiceService_1 = require("../services/invoiceService");
const expenseService_1 = require("../services/expenseService");
const cashDrawerService_1 = require("../services/cashDrawerService");
const dailyCloseService_1 = require("../services/dailyCloseService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
const actorName = (req) => {
    const admin = req.admin;
    return admin?.name ?? admin?.email ?? undefined;
};
const parseRange = (req) => ({
    startDate: req.query.startDate ? new Date(req.query.startDate) : undefined,
    endDate: req.query.endDate ? new Date(req.query.endDate) : undefined,
});
class AccountingController {
    // ── Refunds ──────────────────────────────────────────────────
    listRefunds = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, status, bookingId } = req.query;
        const result = await refundService_1.refundService.listRefunds({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            status: status,
            bookingId: bookingId ? Number(bookingId) : undefined,
            ...parseRange(req),
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Refunds retrieved', result));
    });
    getRefundSummary = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const summary = await refundService_1.refundService.getRefundSummary(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Refund summary retrieved', summary));
    });
    // ── Deposits ─────────────────────────────────────────────────
    createDeposit = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { bookingId, guestId, amount, method, notes } = req.body;
        const deposit = await depositService_1.depositService.createDeposit({
            bookingId: bookingId != null ? Number(bookingId) : undefined,
            guestId: guestId != null ? Number(guestId) : undefined,
            amount: Number(amount),
            method,
            notes,
            receivedBy: actorName(req),
            createdBy: actorName(req),
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Deposit recorded', deposit));
    });
    listDeposits = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, status, bookingId } = req.query;
        const result = await depositService_1.depositService.listDeposits({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            status: status,
            bookingId: bookingId ? Number(bookingId) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Deposits retrieved', result));
    });
    getDepositSummary = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const summary = await depositService_1.depositService.getDepositSummary();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Deposit summary retrieved', summary));
    });
    applyDeposit = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { bookingId } = req.body;
        const deposit = await depositService_1.depositService.applyDeposit(Number(req.params.id), bookingId != null ? Number(bookingId) : undefined);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Deposit applied', deposit));
    });
    refundDeposit = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { reason } = req.body;
        const deposit = await depositService_1.depositService.refundDeposit(Number(req.params.id), {
            reason,
            processedBy: actorName(req),
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Deposit refunded', deposit));
    });
    forfeitDeposit = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { notes } = req.body;
        const deposit = await depositService_1.depositService.forfeitDeposit(Number(req.params.id), notes);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Deposit forfeited', deposit));
    });
    // ── Tax configuration ────────────────────────────────────────
    listTaxRates = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const activeOnly = req.query.activeOnly === 'true';
        const rates = await taxService_1.taxService.listTaxRates(activeOnly);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Tax rates retrieved', rates));
    });
    createTaxRate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const rate = await taxService_1.taxService.createTaxRate(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Tax rate created', rate));
    });
    updateTaxRate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const rate = await taxService_1.taxService.updateTaxRate(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Tax rate updated', rate));
    });
    deleteTaxRate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await taxService_1.taxService.deleteTaxRate(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Tax rate deleted', null));
    });
    // ── Invoices ─────────────────────────────────────────────────
    createInvoice = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { bookingId, notes, dueDate } = req.body;
        const invoice = await invoiceService_1.invoiceService.createInvoiceFromBooking({
            bookingId: Number(bookingId),
            notes,
            dueDate: dueDate ? new Date(dueDate) : undefined,
            createdBy: actorName(req),
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Invoice generated', invoice));
    });
    listInvoices = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, status, bookingId } = req.query;
        const result = await invoiceService_1.invoiceService.listInvoices({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            status: status,
            bookingId: bookingId ? Number(bookingId) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Invoices retrieved', result));
    });
    getInvoice = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const invoice = await invoiceService_1.invoiceService.getInvoiceById(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Invoice retrieved', invoice));
    });
    refreshInvoice = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const invoice = await invoiceService_1.invoiceService.refreshInvoice(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Invoice refreshed', invoice));
    });
    cancelInvoice = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const invoice = await invoiceService_1.invoiceService.cancelInvoice(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Invoice cancelled', invoice));
    });
    // ── Expenses ─────────────────────────────────────────────────
    createExpense = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const expense = await expenseService_1.expenseService.createExpense({
            ...req.body,
            incurredAt: req.body.incurredAt ? new Date(req.body.incurredAt) : undefined,
            createdBy: actorName(req),
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Expense recorded', expense));
    });
    listExpenses = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, category } = req.query;
        const result = await expenseService_1.expenseService.listExpenses({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            category: category,
            ...parseRange(req),
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Expenses retrieved', result));
    });
    getExpense = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const expense = await expenseService_1.expenseService.getExpenseById(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Expense retrieved', expense));
    });
    updateExpense = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const expense = await expenseService_1.expenseService.updateExpense(Number(req.params.id), {
            ...req.body,
            incurredAt: req.body.incurredAt ? new Date(req.body.incurredAt) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Expense updated', expense));
    });
    deleteExpense = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await expenseService_1.expenseService.deleteExpense(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Expense deleted', null));
    });
    getExpenseSummary = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const summary = await expenseService_1.expenseService.getExpenseSummary(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Expense summary retrieved', summary));
    });
    // ── Cash drawer ──────────────────────────────────────────────
    openCashDrawer = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { openingFloat, notes } = req.body;
        const session = await cashDrawerService_1.cashDrawerService.openSession({
            openedBy: actorName(req) ?? 'Front Desk',
            openingFloat: openingFloat != null ? Number(openingFloat) : undefined,
            notes,
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Cash drawer opened', session));
    });
    getCurrentCashDrawer = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const session = await cashDrawerService_1.cashDrawerService.getCurrentSession();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Current cash drawer', session));
    });
    closeCashDrawer = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { countedCash, notes } = req.body;
        const session = await cashDrawerService_1.cashDrawerService.closeSession(Number(req.params.id), {
            countedCash: Number(countedCash),
            closedBy: actorName(req) ?? 'Front Desk',
            notes,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cash drawer closed', session));
    });
    listCashDrawers = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit, status } = req.query;
        const result = await cashDrawerService_1.cashDrawerService.listSessions({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            status: status,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cash drawer sessions retrieved', result));
    });
    // ── Daily close ──────────────────────────────────────────────
    previewDailyClose = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const date = req.query.date ? new Date(req.query.date) : new Date();
        const preview = await dailyCloseService_1.dailyCloseService.previewDailyClose(date);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Daily close preview', preview));
    });
    closeDay = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { businessDate, countedClosing, notes } = req.body;
        const close = await dailyCloseService_1.dailyCloseService.closeDay({
            businessDate: businessDate ? new Date(businessDate) : new Date(),
            countedClosing: countedClosing != null ? Number(countedClosing) : undefined,
            closedBy: actorName(req),
            notes,
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Day closed', close));
    });
    listDailyCloses = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { page, limit } = req.query;
        const result = await dailyCloseService_1.dailyCloseService.listDailyCloses({
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Daily closes retrieved', result));
    });
}
exports.AccountingController = AccountingController;
exports.accountingController = new AccountingController();
//# sourceMappingURL=accountingController.js.map