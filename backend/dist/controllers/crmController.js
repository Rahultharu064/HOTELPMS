"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crmController = exports.CrmController = void 0;
const crmService_1 = require("../services/crmService");
const communicationService_1 = require("../services/communicationService");
const campaignService_1 = require("../services/campaignService");
const journeyService_1 = require("../services/journeyService");
const ApiResponse_1 = require("../utils/ApiResponse");
const asyncHandler_1 = require("../utils/asyncHandler");
const constants_1 = require("../constants");
const actorName = (req) => {
    const admin = req.admin;
    return admin?.name ?? admin?.email ?? undefined;
};
class CrmController {
    // ── Overview ──────────────────────────────────────────────────
    getOverview = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const overview = await crmService_1.crmService.getOverview();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('CRM overview retrieved', overview));
    });
    // ── Guest 360 & CRM ───────────────────────────────────────────
    getGuest360 = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const guest = await crmService_1.crmService.getGuest360(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Guest 360 profile retrieved', guest));
    });
    updateGuestCrm = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const guest = await crmService_1.crmService.updateGuestCrm(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Guest CRM profile updated', guest));
    });
    addPreference = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const pref = await crmService_1.crmService.addPreference(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Guest preference added', pref));
    });
    updatePreference = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const pref = await crmService_1.crmService.updatePreference(Number(req.params.id), Number(req.params.prefId), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Guest preference updated', pref));
    });
    deletePreference = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await crmService_1.crmService.deletePreference(Number(req.params.id), Number(req.params.prefId));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Guest preference removed', result));
    });
    addTag = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const tag = await crmService_1.crmService.addTag(Number(req.params.id), req.body.tag);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Tag added', tag));
    });
    removeTag = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await crmService_1.crmService.removeTag(Number(req.params.id), req.params.tag);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Tag removed', result));
    });
    // ── Corporate Profiles ────────────────────────────────────────
    listCorporates = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { search, isActive, page, limit } = req.query;
        const result = await crmService_1.crmService.listCorporates({
            search: search,
            isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Corporate profiles retrieved', result));
    });
    getCorporate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const corp = await crmService_1.crmService.getCorporate(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Corporate profile retrieved', corp));
    });
    createCorporate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const corp = await crmService_1.crmService.createCorporate(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Corporate profile created', corp));
    });
    updateCorporate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const corp = await crmService_1.crmService.updateCorporate(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Corporate profile updated', corp));
    });
    deleteCorporate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await crmService_1.crmService.deleteCorporate(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Corporate profile deleted', result));
    });
    // ── Segments ──────────────────────────────────────────────────
    listSegments = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const segments = await crmService_1.crmService.listSegments();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Segments retrieved', segments));
    });
    createSegment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const segment = await crmService_1.crmService.createSegment(req.body);
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Segment created', segment));
    });
    updateSegment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const segment = await crmService_1.crmService.updateSegment(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Segment updated', segment));
    });
    deleteSegment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await crmService_1.crmService.deleteSegment(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Segment deleted', result));
    });
    previewSegmentById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { channel, respectConsent } = req.query;
        const preview = await crmService_1.crmService.previewSegmentById(Number(req.params.id), {
            channel: channel,
            respectConsent: respectConsent === 'true',
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Segment preview computed', preview));
    });
    previewSegmentRules = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { rules, channel, respectConsent } = req.body;
        const preview = await crmService_1.crmService.previewSegment(rules, { channel, respectConsent });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Segment rules previewed', preview));
    });
    // ── Campaigns ─────────────────────────────────────────────────
    listCampaigns = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { status, type, channel, page, limit } = req.query;
        const result = await campaignService_1.campaignService.listCampaigns({
            status: status,
            type: type,
            channel: channel,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Campaigns retrieved', result));
    });
    getCampaign = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const campaign = await campaignService_1.campaignService.getCampaign(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Campaign retrieved', campaign));
    });
    createCampaign = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const campaign = await campaignService_1.campaignService.createCampaign(req.body, actorName(req));
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Campaign created', campaign));
    });
    updateCampaign = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const campaign = await campaignService_1.campaignService.updateCampaign(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Campaign updated', campaign));
    });
    deleteCampaign = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const result = await campaignService_1.campaignService.deleteCampaign(Number(req.params.id));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Campaign deleted', result));
    });
    launchCampaign = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const campaign = await campaignService_1.campaignService.launchCampaign(Number(req.params.id), actorName(req));
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Campaign launched', campaign));
    });
    // ── Communications ────────────────────────────────────────────
    listCommunications = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { guestId, bookingId, campaignId, channel, status, page, limit } = req.query;
        const result = await communicationService_1.communicationService.listCommunications({
            guestId: guestId ? Number(guestId) : undefined,
            bookingId: bookingId ? Number(bookingId) : undefined,
            campaignId: campaignId ? Number(campaignId) : undefined,
            channel: channel,
            status: status,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Communications retrieved', result));
    });
    sendCommunication = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const log = await communicationService_1.communicationService.sendAndLog({
            ...req.body,
            sentBy: actorName(req),
        });
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Message processed', log));
    });
    // ── Journey Steps ─────────────────────────────────────────────
    listJourneySteps = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const steps = await journeyService_1.journeyService.listJourneySteps();
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Journey steps retrieved', steps));
    });
    updateJourneyStep = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const step = await journeyService_1.journeyService.updateJourneyStep(Number(req.params.id), req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Journey step updated', step));
    });
    runJourneyRunner = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
        const [journeyResult, scheduledCampaigns] = await Promise.all([
            journeyService_1.journeyService.processDueJourneySteps(),
            campaignService_1.campaignService.processScheduledCampaigns(),
        ]);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Automation sweep completed', {
            journey: journeyResult,
            campaignsLaunched: scheduledCampaigns.length,
        }));
    });
    // ── Review Requests ───────────────────────────────────────────
    listReviewRequests = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { status, page, limit } = req.query;
        const result = await journeyService_1.journeyService.listReviewRequests({
            status: status,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Review requests retrieved', result));
    });
    createReviewRequest = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const reqRecord = await journeyService_1.journeyService.createReviewRequest(req.body, actorName(req));
        res.status(constants_1.HttpStatus.CREATED).json(ApiResponse_1.ApiResponse.success('Review request sent', reqRecord));
    });
    getPublicReviewRequest = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const details = await journeyService_1.journeyService.getReviewRequestByToken(req.params.token);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Review request loaded', details));
    });
    submitPublicReview = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const updated = await journeyService_1.journeyService.submitReviewByToken(req.params.token, req.body);
        res.status(constants_1.HttpStatus.OK).json(ApiResponse_1.ApiResponse.success('Thank you for your review!', updated));
    });
}
exports.CrmController = CrmController;
exports.crmController = new CrmController();
//# sourceMappingURL=crmController.js.map