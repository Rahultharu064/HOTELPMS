import { Request, Response } from 'express';
import { CouponService } from '../services/couponService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

const couponService = new CouponService();

export class CouponController {
  // Public: active offers shown on the website
  getPublicOffers = asyncHandler(async (_req: Request, res: Response) => {
    const offers = await couponService.getPublicOffers();
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Offers retrieved successfully', offers)
    );
  });

  // Public: validate a coupon against a cart amount
  validateCoupon = asyncHandler(async (req: Request, res: Response) => {
    const { code, amount } = req.body;
    const result = await couponService.validateCoupon(code, Number(amount));

    res.status(HttpStatus.OK).json(
      ApiResponse.success('Coupon applied successfully', {
        code: result.coupon.code,
        title: result.coupon.title,
        description: result.coupon.description,
        discountType: result.coupon.discountType,
        discountValue: result.coupon.discountValue,
        discountAmount: result.discountAmount,
        finalAmount: result.finalAmount,
      })
    );
  });

  getAllCoupons = asyncHandler(async (_req: Request, res: Response) => {
    const coupons = await couponService.getAllCoupons();
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Coupons retrieved successfully', coupons)
    );
  });

  getCouponById = asyncHandler(async (req: Request, res: Response) => {
    const coupon = await couponService.getCouponById(Number(req.params.id));
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Coupon retrieved successfully', coupon)
    );
  });

  createCoupon = asyncHandler(async (req: Request, res: Response) => {
    const coupon = await couponService.createCoupon(req.body);
    res.status(HttpStatus.CREATED).json(
      ApiResponse.success('Coupon created successfully', coupon)
    );
  });

  updateCoupon = asyncHandler(async (req: Request, res: Response) => {
    const coupon = await couponService.updateCoupon(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Coupon updated successfully', coupon)
    );
  });

  deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
    await couponService.deleteCoupon(Number(req.params.id));
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Coupon deleted successfully', null)
    );
  });
}

export default CouponController;
