import { Request, Response } from 'express';
import { pricingService } from '../services/pricingService';
import { inventoryLockService } from '../services/inventoryLockService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

export class RateController {
  // ── Public Quote, Plans, Policies & Checkout Holds ────────────
  listPublicRatePlans = asyncHandler(async (req: Request, res: Response) => {
    const roomTypeId = req.query.roomTypeId ? Number(req.query.roomTypeId) : undefined;
    const plans = await pricingService.listRatePlans({
      roomTypeId,
      activeOnly: true,
      publicOnly: true,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Rate plans retrieved', plans));
  });

  listPublicPolicies = asyncHandler(async (_req: Request, res: Response) => {
    const policies = await pricingService.listCancellationPolicies(true);
    res.status(HttpStatus.OK).json(ApiResponse.success('Cancellation policies retrieved', policies));
  });

  quoteStay = asyncHandler(async (req: Request, res: Response) => {
    const quote = await pricingService.quoteStay(req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Stay quote computed', quote));
  });

  createHold = asyncHandler(async (req: Request, res: Response) => {
    const result = await inventoryLockService.createHold(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Inventory hold created', result));
  });

  releaseHold = asyncHandler(async (req: Request, res: Response) => {
    const result = await inventoryLockService.releaseHold(req.params.token);
    res.status(HttpStatus.OK).json(ApiResponse.success('Inventory hold released', result));
  });

  // ── Admin Rate Plans ──────────────────────────────────────────
  listAdminRatePlans = asyncHandler(async (req: Request, res: Response) => {
    const roomTypeId = req.query.roomTypeId ? Number(req.query.roomTypeId) : undefined;
    const plans = await pricingService.listRatePlans({ roomTypeId });
    res.status(HttpStatus.OK).json(ApiResponse.success('Rate plans retrieved', plans));
  });

  createRatePlan = asyncHandler(async (req: Request, res: Response) => {
    const plan = await pricingService.createRatePlan(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Rate plan created', plan));
  });

  updateRatePlan = asyncHandler(async (req: Request, res: Response) => {
    const plan = await pricingService.updateRatePlan(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Rate plan updated', plan));
  });

  deleteRatePlan = asyncHandler(async (req: Request, res: Response) => {
    const result = await pricingService.deleteRatePlan(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Rate plan deleted', result));
  });

  // ── Admin Date Overrides ──────────────────────────────────────
  listDateOverrides = asyncHandler(async (req: Request, res: Response) => {
    const { roomTypeId, ratePlanId, startDate, endDate } = req.query;
    const overrides = await pricingService.listDateOverrides({
      roomTypeId: roomTypeId ? Number(roomTypeId) : undefined,
      ratePlanId: ratePlanId ? Number(ratePlanId) : undefined,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Date overrides retrieved', overrides));
  });

  upsertDateOverrides = asyncHandler(async (req: Request, res: Response) => {
    const result = await pricingService.upsertDateOverrides(req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Date pricing overrides saved', result));
  });

  deleteDateOverride = asyncHandler(async (req: Request, res: Response) => {
    const result = await pricingService.deleteDateOverride(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Date override deleted', result));
  });

  // ── Admin Cancellation Policies ───────────────────────────────
  listAdminPolicies = asyncHandler(async (_req: Request, res: Response) => {
    const policies = await pricingService.listCancellationPolicies(false);
    res.status(HttpStatus.OK).json(ApiResponse.success('Cancellation policies retrieved', policies));
  });

  createPolicy = asyncHandler(async (req: Request, res: Response) => {
    const policy = await pricingService.createCancellationPolicy(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Cancellation policy created', policy));
  });

  updatePolicy = asyncHandler(async (req: Request, res: Response) => {
    const policy = await pricingService.updateCancellationPolicy(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Cancellation policy updated', policy));
  });

  deletePolicy = asyncHandler(async (req: Request, res: Response) => {
    const result = await pricingService.deleteCancellationPolicy(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Cancellation policy deleted', result));
  });

  // ── Admin Active Holds ────────────────────────────────────────
  listActiveHolds = asyncHandler(async (_req: Request, res: Response) => {
    const holds = await inventoryLockService.listActiveHolds();
    res.status(HttpStatus.OK).json(ApiResponse.success('Active inventory holds retrieved', holds));
  });
}

export const rateController = new RateController();
