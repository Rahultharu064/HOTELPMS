import { Request, Response } from 'express';
export declare class BookingController {
    getAllBookings: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getBookingById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createBooking: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateBooking: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateBookingStatus: (req: Request, res: Response, next: import("express").NextFunction) => void;
    cancelBooking: (req: Request, res: Response, next: import("express").NextFunction) => void;
    changeOrUpgradeRoom: (req: Request, res: Response, next: import("express").NextFunction) => void;
    previewCancellation: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getBookingStatistics: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=bookingController.d.ts.map