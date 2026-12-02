import { Request, Response } from 'express';
import { refundService } from '../services/refundService';
import { depositService } from '../services/depositService';
import { taxService } from '../services/taxService';
import { invoiceService } from '../services/invoiceService';
import { expenseService } from '../services/expenseService';
import { cashDrawerService } from '../services/cashDrawerService';
import { dailyCloseService } from '../services/dailyCloseService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

const actorName = (req: Request): string | undefined => {
  const admin = (req as any).admin;
  return admin?.name ?? admin?.email ?? undefined;
};

const parseRange = (req: Request) => ({
  startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
  endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
});

export class AccountingController {
  // ── Refunds ──────────────────────────────────────────────────
  listRefunds = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, status, bookingId } = req.query;
    const result = await refundService.listRefunds({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status: status as any,
      bookingId: bookingId ? Number(bookingId) : undefined,
      ...parseRange(req),
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Refunds retrieved', result));
  });

  getRefundSummary = asyncHandler(async (req: Request, res: Response) => {
    const summary = await refundService.getRefundSummary(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Refund summary retrieved', summary));
  });

  // ── Deposits ─────────────────────────────────────────────────
  createDeposit = asyncHandler(async (req: Request, res: Response) => {
    const { bookingId, guestId, amount, method, notes } = req.body;
    const deposit = await depositService.createDeposit({
      bookingId: bookingId != null ? Number(bookingId) : undefined,
      guestId: guestId != null ? Number(guestId) : undefined,
      amount: Number(amount),
      method,
      notes,
      receivedBy: actorName(req),
      createdBy: actorName(req),
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Deposit recorded', deposit));
  });

  listDeposits = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, status, bookingId } = req.query;
    const result = await depositService.listDeposits({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status: status as any,
      bookingId: bookingId ? Number(bookingId) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Deposits retrieved', result));
  });

  getDepositSummary = asyncHandler(async (_req: Request, res: Response) => {
    const summary = await depositService.getDepositSummary();
    res.status(HttpStatus.OK).json(ApiResponse.success('Deposit summary retrieved', summary));
  });

  applyDeposit = asyncHandler(async (req: Request, res: Response) => {
    const { bookingId } = req.body;
    const deposit = await depositService.applyDeposit(
      Number(req.params.id),
      bookingId != null ? Number(bookingId) : undefined
    );
    res.status(HttpStatus.OK).json(ApiResponse.success('Deposit applied', deposit));
  });

  refundDeposit = asyncHandler(async (req: Request, res: Response) => {
    const { reason } = req.body;
    const deposit = await depositService.refundDeposit(Number(req.params.id), {
      reason,
      processedBy: actorName(req),
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Deposit refunded', deposit));
  });

  forfeitDeposit = asyncHandler(async (req: Request, res: Response) => {
    const { notes } = req.body;
    const deposit = await depositService.forfeitDeposit(Number(req.params.id), notes);
    res.status(HttpStatus.OK).json(ApiResponse.success('Deposit forfeited', deposit));
  });

  // ── Tax configuration ────────────────────────────────────────
  listTaxRates = asyncHandler(async (req: Request, res: Response) => {
    const activeOnly = req.query.activeOnly === 'true';
    const rates = await taxService.listTaxRates(activeOnly);
    res.status(HttpStatus.OK).json(ApiResponse.success('Tax rates retrieved', rates));
  });

  createTaxRate = asyncHandler(async (req: Request, res: Response) => {
    const rate = await taxService.createTaxRate(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Tax rate created', rate));
  });

  updateTaxRate = asyncHandler(async (req: Request, res: Response) => {
    const rate = await taxService.updateTaxRate(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Tax rate updated', rate));
  });

  deleteTaxRate = asyncHandler(async (req: Request, res: Response) => {
    await taxService.deleteTaxRate(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Tax rate deleted', null));
  });

  // ── Invoices ─────────────────────────────────────────────────
  createInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { bookingId, notes, dueDate } = req.body;
    const invoice = await invoiceService.createInvoiceFromBooking({
      bookingId: Number(bookingId),
      notes,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      createdBy: actorName(req),
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Invoice generated', invoice));
  });

  listInvoices = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, status, bookingId } = req.query;
    const result = await invoiceService.listInvoices({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status: status as string,
      bookingId: bookingId ? Number(bookingId) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Invoices retrieved', result));
  });

  getInvoice = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await invoiceService.getInvoiceById(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Invoice retrieved', invoice));
  });

  refreshInvoice = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await invoiceService.refreshInvoice(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Invoice refreshed', invoice));
  });

  cancelInvoice = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await invoiceService.cancelInvoice(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Invoice cancelled', invoice));
  });

  // ── Expenses ─────────────────────────────────────────────────
  createExpense = asyncHandler(async (req: Request, res: Response) => {
    const expense = await expenseService.createExpense({
      ...req.body,
      incurredAt: req.body.incurredAt ? new Date(req.body.incurredAt) : undefined,
      createdBy: actorName(req),
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Expense recorded', expense));
  });

  listExpenses = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, category } = req.query;
    const result = await expenseService.listExpenses({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      category: category as any,
      ...parseRange(req),
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Expenses retrieved', result));
  });

  getExpense = asyncHandler(async (req: Request, res: Response) => {
    const expense = await expenseService.getExpenseById(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Expense retrieved', expense));
  });

  updateExpense = asyncHandler(async (req: Request, res: Response) => {
    const expense = await expenseService.updateExpense(Number(req.params.id), {
      ...req.body,
      incurredAt: req.body.incurredAt ? new Date(req.body.incurredAt) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Expense updated', expense));
  });

  deleteExpense = asyncHandler(async (req: Request, res: Response) => {
    await expenseService.deleteExpense(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Expense deleted', null));
  });

  getExpenseSummary = asyncHandler(async (req: Request, res: Response) => {
    const summary = await expenseService.getExpenseSummary(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Expense summary retrieved', summary));
  });

  // ── Cash drawer ──────────────────────────────────────────────
  openCashDrawer = asyncHandler(async (req: Request, res: Response) => {
    const { openingFloat, notes } = req.body;
    const session = await cashDrawerService.openSession({
      openedBy: actorName(req) ?? 'Front Desk',
      openingFloat: openingFloat != null ? Number(openingFloat) : undefined,
      notes,
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Cash drawer opened', session));
  });

  getCurrentCashDrawer = asyncHandler(async (_req: Request, res: Response) => {
    const session = await cashDrawerService.getCurrentSession();
    res.status(HttpStatus.OK).json(ApiResponse.success('Current cash drawer', session));
  });

  closeCashDrawer = asyncHandler(async (req: Request, res: Response) => {
    const { countedCash, notes } = req.body;
    const session = await cashDrawerService.closeSession(Number(req.params.id), {
      countedCash: Number(countedCash),
      closedBy: actorName(req) ?? 'Front Desk',
      notes,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Cash drawer closed', session));
  });

  listCashDrawers = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, status } = req.query;
    const result = await cashDrawerService.listSessions({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status: status as any,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Cash drawer sessions retrieved', result));
  });

  // ── Daily close ──────────────────────────────────────────────
  previewDailyClose = asyncHandler(async (req: Request, res: Response) => {
    const date = req.query.date ? new Date(req.query.date as string) : new Date();
    const preview = await dailyCloseService.previewDailyClose(date);
    res.status(HttpStatus.OK).json(ApiResponse.success('Daily close preview', preview));
  });

  closeDay = asyncHandler(async (req: Request, res: Response) => {
    const { businessDate, countedClosing, notes } = req.body;
    const close = await dailyCloseService.closeDay({
      businessDate: businessDate ? new Date(businessDate) : new Date(),
      countedClosing: countedClosing != null ? Number(countedClosing) : undefined,
      closedBy: actorName(req),
      notes,
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Day closed', close));
  });

  listDailyCloses = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query;
    const result = await dailyCloseService.listDailyCloses({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Daily closes retrieved', result));
  });
}

export const accountingController = new AccountingController();
