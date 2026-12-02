"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateController = exports.RateController = void 0;
const pricingService_1 = require("../services/pricingService");
const inventoryLockService_1 = require("../services/inventoryLockService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
class RateController {
    // ── Public Quote, Plans, Policies & Checkout Holds ────────────
    listPublicRatePlans = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const roomTypeId = req.query.roomTypeId ? Number(req.query.roomTypeId) : undefined;
        const plans = await pricingService_1.pricingService.listRatePlans({
            roomTypeId,
            activeOnly: true,
            publicOnly: true,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Rate plans retrieved', plans));
    });
    listPublicPolicies = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const policies = await pricingService_1.pricingService.listCancellationPolicies(true);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cancellation policies retrieved', policies));
    });
    quoteStay = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const quote = await pricingService_1.pricingService.quoteStay(req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Stay quote computed', quote));
    });
    createHold = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await inventoryLockService_1.inventoryLockService.createHold(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Inventory hold created', result));
    });
    releaseHold = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await inventoryLockService_1.inventoryLockService.releaseHold(req.params.token);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Inventory hold released', result));
    });
    // ── Admin Rate Plans ──────────────────────────────────────────
    listAdminRatePlans = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const roomTypeId = req.query.roomTypeId ? Number(req.query.roomTypeId) : undefined;
        const plans = await pricingService_1.pricingService.listRatePlans({ roomTypeId });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Rate plans retrieved', plans));
    });
    createRatePlan = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const plan = await pricingService_1.pricingService.createRatePlan(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Rate plan created', plan));
    });
    updateRatePlan = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const plan = await pricingService_1.pricingService.updateRatePlan(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Rate plan updated', plan));
    });
    deleteRatePlan = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await pricingService_1.pricingService.deleteRatePlan(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Rate plan deleted', result));
    });
    // ── Admin Date Overrides ──────────────────────────────────────
    listDateOverrides = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { roomTypeId, ratePlanId, startDate, endDate } = req.query;
        const overrides = await pricingService_1.pricingService.listDateOverrides({
            roomTypeId: roomTypeId ? Number(roomTypeId) : undefined,
            ratePlanId: ratePlanId ? Number(ratePlanId) : undefined,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Date overrides retrieved', overrides));
    });
    upsertDateOverrides = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await pricingService_1.pricingService.upsertDateOverrides(req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Date pricing overrides saved', result));
    });
    deleteDateOverride = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await pricingService_1.pricingService.deleteDateOverride(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Date override deleted', result));
    });
    // ── Admin Cancellation Policies ───────────────────────────────
    listAdminPolicies = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const policies = await pricingService_1.pricingService.listCancellationPolicies(false);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cancellation policies retrieved', policies));
    });
    createPolicy = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const policy = await pricingService_1.pricingService.createCancellationPolicy(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Cancellation policy created', policy));
    });
    updatePolicy = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const policy = await pricingService_1.pricingService.updateCancellationPolicy(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cancellation policy updated', policy));
    });
    deletePolicy = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await pricingService_1.pricingService.deleteCancellationPolicy(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Cancellation policy deleted', result));
    });
    // ── Admin Active Holds ────────────────────────────────────────
    listActiveHolds = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const holds = await inventoryLockService_1.inventoryLockService.listActiveHolds();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Active inventory holds retrieved', holds));
    });
}
exports.RateController = RateController;
exports.rateController = new RateController();
//# sourceMappingURL=rateController.js.map