import { Request, Response } from 'express';
export declare class CouponController {
    getPublicOffers: (req: Request, res: Response, next: import("express").NextFunction) => void;
    validateCoupon: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getAllCoupons: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getCouponById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createCoupon: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateCoupon: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteCoupon: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export default CouponController;
//# sourceMappingURL=couponController.d.ts.map