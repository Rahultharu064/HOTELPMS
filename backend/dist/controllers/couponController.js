"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponController = void 0;
const couponService_1 = require("../services/couponService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
const couponService = new couponService_1.CouponService();
class CouponController {
    // Public: active offers shown on the website
    getPublicOffers = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const offers = await couponService.getPublicOffers();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Offers retrieved successfully', offers));
    });
    // Public: validate a coupon against a cart amount
    validateCoupon = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { code, amount } = req.body;
        const result = await couponService.validateCoupon(code, Number(amount));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Coupon applied successfully', {
            code: result.coupon.code,
            title: result.coupon.title,
            description: result.coupon.description,
            discountType: result.coupon.discountType,
            discountValue: result.coupon.discountValue,
            discountAmount: result.discountAmount,
            finalAmount: result.finalAmount,
        }));
    });
    getAllCoupons = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const coupons = await couponService.getAllCoupons();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Coupons retrieved successfully', coupons));
    });
    getCouponById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const coupon = await couponService.getCouponById(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Coupon retrieved successfully', coupon));
    });
    createCoupon = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const coupon = await couponService.createCoupon(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Coupon created successfully', coupon));
    });
    updateCoupon = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const coupon = await couponService.updateCoupon(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Coupon updated successfully', coupon));
    });
    deleteCoupon = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await couponService.deleteCoupon(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Coupon deleted successfully', null));
    });
}
exports.CouponController = CouponController;
exports.default = CouponController;
//# sourceMappingURL=couponController.js.map