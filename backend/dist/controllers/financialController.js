"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financialController = exports.FinancialController = void 0;
const financialService_1 = require("../services/financialService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
const parseRange = (req) => {
    const { startDate, endDate } = req.query;
    return {
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
    };
};
class FinancialController {
    getSummary = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const summary = await financialService_1.financialService.getFinancialSummary(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Financial summary retrieved', summary));
    });
    getBookingMoneyModel = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const model = await financialService_1.financialService.getMoneyModel(Number(req.params.bookingId));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Booking money model retrieved', model));
    });
    getLedger = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const entries = await financialService_1.financialService.getLedger(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Ledger retrieved', entries));
    });
    getTrialBalance = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const trial = await financialService_1.financialService.getTrialBalance(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Trial balance retrieved', trial));
    });
    reconcilePayments = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await financialService_1.financialService.reconcilePayments(parseRange(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Reconciliation complete', result));
    });
    exportReport = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { type } = req.params;
        const csv = await financialService_1.financialService.exportReport(type, parseRange(req));
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${type}-${Date.now()}.csv"`);
        res.status(constants_1.HttpStatus.OK).send(csv);
    });
}
exports.FinancialController = FinancialController;
exports.financialController = new FinancialController();
//# sourceMappingURL=financialController.js.map