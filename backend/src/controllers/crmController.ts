import { Request, Response } from 'express';
import { crmService } from '../services/crmService';
import { communicationService } from '../services/communicationService';
import { campaignService } from '../services/campaignService';
import { journeyService } from '../services/journeyService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants';

const actorName = (req: Request): string | undefined => {
  const admin = (req as any).admin;
  return admin?.name ?? admin?.email ?? undefined;
};

export class CrmController {
  // ── Overview ──────────────────────────────────────────────────
  getOverview = asyncHandler(async (_req: Request, res: Response) => {
    const overview = await crmService.getOverview();
    res.status(HttpStatus.OK).json(ApiResponse.success('CRM overview retrieved', overview));
  });

  // ── Guest 360 & CRM ───────────────────────────────────────────
  getGuest360 = asyncHandler(async (req: Request, res: Response) => {
    const guest = await crmService.getGuest360(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Guest 360 profile retrieved', guest));
  });

  updateGuestCrm = asyncHandler(async (req: Request, res: Response) => {
    const guest = await crmService.updateGuestCrm(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Guest CRM profile updated', guest));
  });

  addPreference = asyncHandler(async (req: Request, res: Response) => {
    const pref = await crmService.addPreference(Number(req.params.id), req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Guest preference added', pref));
  });

  updatePreference = asyncHandler(async (req: Request, res: Response) => {
    const pref = await crmService.updatePreference(
      Number(req.params.id),
      Number(req.params.prefId),
      req.body
    );
    res.status(HttpStatus.OK).json(ApiResponse.success('Guest preference updated', pref));
  });

  deletePreference = asyncHandler(async (req: Request, res: Response) => {
    const result = await crmService.deletePreference(
      Number(req.params.id),
      Number(req.params.prefId)
    );
    res.status(HttpStatus.OK).json(ApiResponse.success('Guest preference removed', result));
  });

  addTag = asyncHandler(async (req: Request, res: Response) => {
    const tag = await crmService.addTag(Number(req.params.id), req.body.tag);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Tag added', tag));
  });

  removeTag = asyncHandler(async (req: Request, res: Response) => {
    const result = await crmService.removeTag(Number(req.params.id), req.params.tag);
    res.status(HttpStatus.OK).json(ApiResponse.success('Tag removed', result));
  });

  // ── Corporate Profiles ────────────────────────────────────────
  listCorporates = asyncHandler(async (req: Request, res: Response) => {
    const { search, isActive, page, limit } = req.query;
    const result = await crmService.listCorporates({
      search: search as string,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Corporate profiles retrieved', result));
  });

  getCorporate = asyncHandler(async (req: Request, res: Response) => {
    const corp = await crmService.getCorporate(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Corporate profile retrieved', corp));
  });

  createCorporate = asyncHandler(async (req: Request, res: Response) => {
    const corp = await crmService.createCorporate(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Corporate profile created', corp));
  });

  updateCorporate = asyncHandler(async (req: Request, res: Response) => {
    const corp = await crmService.updateCorporate(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Corporate profile updated', corp));
  });

  deleteCorporate = asyncHandler(async (req: Request, res: Response) => {
    const result = await crmService.deleteCorporate(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Corporate profile deleted', result));
  });

  // ── Segments ──────────────────────────────────────────────────
  listSegments = asyncHandler(async (_req: Request, res: Response) => {
    const segments = await crmService.listSegments();
    res.status(HttpStatus.OK).json(ApiResponse.success('Segments retrieved', segments));
  });

  createSegment = asyncHandler(async (req: Request, res: Response) => {
    const segment = await crmService.createSegment(req.body);
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Segment created', segment));
  });

  updateSegment = asyncHandler(async (req: Request, res: Response) => {
    const segment = await crmService.updateSegment(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Segment updated', segment));
  });

  deleteSegment = asyncHandler(async (req: Request, res: Response) => {
    const result = await crmService.deleteSegment(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Segment deleted', result));
  });

  previewSegmentById = asyncHandler(async (req: Request, res: Response) => {
    const { channel, respectConsent } = req.query;
    const preview = await crmService.previewSegmentById(Number(req.params.id), {
      channel: channel as any,
      respectConsent: respectConsent === 'true',
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Segment preview computed', preview));
  });

  previewSegmentRules = asyncHandler(async (req: Request, res: Response) => {
    const { rules, channel, respectConsent } = req.body;
    const preview = await crmService.previewSegment(rules, { channel, respectConsent });
    res.status(HttpStatus.OK).json(ApiResponse.success('Segment rules previewed', preview));
  });

  // ── Campaigns ─────────────────────────────────────────────────
  listCampaigns = asyncHandler(async (req: Request, res: Response) => {
    const { status, type, channel, page, limit } = req.query;
    const result = await campaignService.listCampaigns({
      status: status as any,
      type: type as any,
      channel: channel as any,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Campaigns retrieved', result));
  });

  getCampaign = asyncHandler(async (req: Request, res: Response) => {
    const campaign = await campaignService.getCampaign(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Campaign retrieved', campaign));
  });

  createCampaign = asyncHandler(async (req: Request, res: Response) => {
    const campaign = await campaignService.createCampaign(req.body, actorName(req));
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Campaign created', campaign));
  });

  updateCampaign = asyncHandler(async (req: Request, res: Response) => {
    const campaign = await campaignService.updateCampaign(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Campaign updated', campaign));
  });

  deleteCampaign = asyncHandler(async (req: Request, res: Response) => {
    const result = await campaignService.deleteCampaign(Number(req.params.id));
    res.status(HttpStatus.OK).json(ApiResponse.success('Campaign deleted', result));
  });

  launchCampaign = asyncHandler(async (req: Request, res: Response) => {
    const campaign = await campaignService.launchCampaign(Number(req.params.id), actorName(req));
    res.status(HttpStatus.OK).json(ApiResponse.success('Campaign launched', campaign));
  });

  // ── Communications ────────────────────────────────────────────
  listCommunications = asyncHandler(async (req: Request, res: Response) => {
    const { guestId, bookingId, campaignId, channel, status, page, limit } = req.query;
    const result = await communicationService.listCommunications({
      guestId: guestId ? Number(guestId) : undefined,
      bookingId: bookingId ? Number(bookingId) : undefined,
      campaignId: campaignId ? Number(campaignId) : undefined,
      channel: channel as any,
      status: status as any,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Communications retrieved', result));
  });

  sendCommunication = asyncHandler(async (req: Request, res: Response) => {
    const log = await communicationService.sendAndLog({
      ...req.body,
      sentBy: actorName(req),
    });
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Message processed', log));
  });

  // ── Journey Steps ─────────────────────────────────────────────
  listJourneySteps = asyncHandler(async (_req: Request, res: Response) => {
    const steps = await journeyService.listJourneySteps();
    res.status(HttpStatus.OK).json(ApiResponse.success('Journey steps retrieved', steps));
  });

  updateJourneyStep = asyncHandler(async (req: Request, res: Response) => {
    const step = await journeyService.updateJourneyStep(Number(req.params.id), req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Journey step updated', step));
  });

  runJourneyRunner = asyncHandler(async (_req: Request, res: Response) => {
    const [journeyResult, scheduledCampaigns] = await Promise.all([
      journeyService.processDueJourneySteps(),
      campaignService.processScheduledCampaigns(),
    ]);
    res.status(HttpStatus.OK).json(
      ApiResponse.success('Automation sweep completed', {
        journey: journeyResult,
        campaignsLaunched: scheduledCampaigns.length,
      })
    );
  });

  // ── Review Requests ───────────────────────────────────────────
  listReviewRequests = asyncHandler(async (req: Request, res: Response) => {
    const { status, page, limit } = req.query;
    const result = await journeyService.listReviewRequests({
      status: status as any,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.status(HttpStatus.OK).json(ApiResponse.success('Review requests retrieved', result));
  });

  createReviewRequest = asyncHandler(async (req: Request, res: Response) => {
    const reqRecord = await journeyService.createReviewRequest(req.body, actorName(req));
    res.status(HttpStatus.CREATED).json(ApiResponse.success('Review request sent', reqRecord));
  });

  getPublicReviewRequest = asyncHandler(async (req: Request, res: Response) => {
    const details = await journeyService.getReviewRequestByToken(req.params.token);
    res.status(HttpStatus.OK).json(ApiResponse.success('Review request loaded', details));
  });

  submitPublicReview = asyncHandler(async (req: Request, res: Response) => {
    const updated = await journeyService.submitReviewByToken(req.params.token, req.body);
    res.status(HttpStatus.OK).json(ApiResponse.success('Thank you for your review!', updated));
  });
}

export const crmController = new CrmController();
