import { Request, Response } from 'express';
export declare class AccountingController {
    listRefunds: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getRefundSummary: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createDeposit: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listDeposits: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getDepositSummary: (req: Request, res: Response, next: import("express").NextFunction) => void;
    applyDeposit: (req: Request, res: Response, next: import("express").NextFunction) => void;
    refundDeposit: (req: Request, res: Response, next: import("express").NextFunction) => void;
    forfeitDeposit: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listTaxRates: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createTaxRate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateTaxRate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteTaxRate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createInvoice: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listInvoices: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getInvoice: (req: Request, res: Response, next: import("express").NextFunction) => void;
    refreshInvoice: (req: Request, res: Response, next: import("express").NextFunction) => void;
    cancelInvoice: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createExpense: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listExpenses: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getExpense: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateExpense: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteExpense: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getExpenseSummary: (req: Request, res: Response, next: import("express").NextFunction) => void;
    openCashDrawer: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getCurrentCashDrawer: (req: Request, res: Response, next: import("express").NextFunction) => void;
    closeCashDrawer: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listCashDrawers: (req: Request, res: Response, next: import("express").NextFunction) => void;
    previewDailyClose: (req: Request, res: Response, next: import("express").NextFunction) => void;
    closeDay: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listDailyCloses: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const accountingController: AccountingController;
//# sourceMappingURL=accountingController.d.ts.map