import { Request, Response } from 'express';
export declare class PaymentController {
    initiatePayment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    verifyEsewa: (req: Request, res: Response, next: import("express").NextFunction) => void;
    verifyKhalti: (req: Request, res: Response, next: import("express").NextFunction) => void;
    refundPayment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getAllPayments: (req: Request, res: Response, next: import("express").NextFunction) => void;
    retryPayment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    markPaymentFailed: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getTransactions: (req: Request, res: Response, next: import("express").NextFunction) => void;
    reconcilePayments: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=paymentController.d.ts.map