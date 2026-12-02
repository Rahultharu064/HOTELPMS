import { Request, Response } from 'express';
export declare class FinancialController {
    getSummary: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getBookingMoneyModel: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getLedger: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getTrialBalance: (req: Request, res: Response, next: import("express").NextFunction) => void;
    reconcilePayments: (req: Request, res: Response, next: import("express").NextFunction) => void;
    exportReport: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const financialController: FinancialController;
//# sourceMappingURL=financialController.d.ts.map