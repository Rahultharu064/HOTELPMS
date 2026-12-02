import { Request, Response } from 'express';
import { financialService } from '../services/financialService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

const parseRange = (req: Request) => {
  const { startDate, endDate } = req.query;
  return {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
  };
};

export class FinancialController {
  getSummary = asyncHandler(async (req: Request, res: Response) => {
    const summary = await financialService.getFinancialSummary(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Financial summary retrieved', summary));
  });

  getBookingMoneyModel = asyncHandler(async (req: Request, res: Response) => {
    const model = await financialService.getMoneyModel(Number(req.params.bookingId));
    res.status(HttpStatus.OK).json(ApiResponse.success('Booking money model retrieved', model));
  });

  getLedger = asyncHandler(async (req: Request, res: Response) => {
    const entries = await financialService.getLedger(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Ledger retrieved', entries));
  });

  getTrialBalance = asyncHandler(async (req: Request, res: Response) => {
    const trial = await financialService.getTrialBalance(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Trial balance retrieved', trial));
  });

  reconcilePayments = asyncHandler(async (req: Request, res: Response) => {
    const result = await financialService.reconcilePayments(parseRange(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Reconciliation complete', result));
  });

  exportReport = asyncHandler(async (req: Request, res: Response) => {
    const { type } = req.params as { type: 'payments' | 'refunds' | 'expenses' | 'invoices' | 'ledger' };
    const csv = await financialService.exportReport(type, parseRange(req));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-${Date.now()}.csv"`);
    res.status(HttpStatus.OK).send(csv);
  });
}

export const financialController = new FinancialController();
