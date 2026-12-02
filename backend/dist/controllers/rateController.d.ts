import { Request, Response } from 'express';
export declare class RateController {
    listPublicRatePlans: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listPublicPolicies: (req: Request, res: Response, next: import("express").NextFunction) => void;
    quoteStay: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createHold: (req: Request, res: Response, next: import("express").NextFunction) => void;
    releaseHold: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listAdminRatePlans: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createRatePlan: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateRatePlan: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteRatePlan: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listDateOverrides: (req: Request, res: Response, next: import("express").NextFunction) => void;
    upsertDateOverrides: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteDateOverride: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listAdminPolicies: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createPolicy: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updatePolicy: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deletePolicy: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listActiveHolds: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const rateController: RateController;
//# sourceMappingURL=rateController.d.ts.map