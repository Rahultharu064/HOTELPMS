import { Router } from 'express';
import { crmController } from '../controllers/crmController';
import { validate } from '../middlewares/validateMiddleware';
import { authenticateAdmin, authorizeRoles } from '../middlewares/adminAuthMiddleware';
import {
  crmIdParamSchema,
  guestPrefIdParamSchema,
  guestTagParamSchema,
  updateGuestCrmSchema,
  addGuestPreferenceSchema,
  updateGuestPreferenceSchema,
  addGuestTagSchema,
  createCorporateSchema,
  updateCorporateSchema,
  createSegmentSchema,
  updateSegmentSchema,
  previewSegmentRulesSchema,
  createCampaignSchema,
  updateCampaignSchema,
  sendCommunicationSchema,
  updateJourneyStepSchema,
  createReviewRequestSchema,
  publicReviewTokenSchema,
  submitPublicReviewSchema,
} from '../validation/crmValidation';

const router = Router();

const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [authenticateAdmin as any, authorizeRoles(...roles) as any];

// ── Public review-request endpoints (token-authenticated) ──────
router.get(
  '/review-requests/public/:token',
  validate(publicReviewTokenSchema),
  crmController.getPublicReviewRequest
);
router.post(
  '/review-requests/public/:token',
  validate(submitPublicReviewSchema),
  crmController.submitPublicReview
);

// ── CRM Overview ───────────────────────────────────────────────
router.get('/overview', ...admin, crmController.getOverview);

// ── Guest 360, Preferences & Tags ──────────────────────────────
router.get('/guests/:id', ...admin, validate(crmIdParamSchema), crmController.getGuest360);
router.put('/guests/:id', ...admin, validate(updateGuestCrmSchema), crmController.updateGuestCrm);
router.post('/guests/:id/preferences', ...admin, validate(addGuestPreferenceSchema), crmController.addPreference);
router.put('/guests/:id/preferences/:prefId', ...admin, validate(updateGuestPreferenceSchema), crmController.updatePreference);
router.delete('/guests/:id/preferences/:prefId', ...admin, validate(guestPrefIdParamSchema), crmController.deletePreference);
router.post('/guests/:id/tags', ...admin, validate(addGuestTagSchema), crmController.addTag);
router.delete('/guests/:id/tags/:tag', ...admin, validate(guestTagParamSchema), crmController.removeTag);

// ── Corporate Profiles ─────────────────────────────────────────
router.get('/corporates', ...admin, crmController.listCorporates);
router.get('/corporates/:id', ...admin, validate(crmIdParamSchema), crmController.getCorporate);
router.post('/corporates', ...admin, validate(createCorporateSchema), crmController.createCorporate);
router.put('/corporates/:id', ...admin, validate(updateCorporateSchema), crmController.updateCorporate);
router.delete('/corporates/:id', ...admin, validate(crmIdParamSchema), crmController.deleteCorporate);

// ── Segments ───────────────────────────────────────────────────
router.get('/segments', ...admin, crmController.listSegments);
router.post('/segments', ...admin, validate(createSegmentSchema), crmController.createSegment);
router.post('/segments/preview', ...admin, validate(previewSegmentRulesSchema), crmController.previewSegmentRules);
router.get('/segments/:id/preview', ...admin, validate(crmIdParamSchema), crmController.previewSegmentById);
router.put('/segments/:id', ...admin, validate(updateSegmentSchema), crmController.updateSegment);
router.delete('/segments/:id', ...admin, validate(crmIdParamSchema), crmController.deleteSegment);

// ── Campaigns ──────────────────────────────────────────────────
router.get('/campaigns', ...admin, crmController.listCampaigns);
router.get('/campaigns/:id', ...admin, validate(crmIdParamSchema), crmController.getCampaign);
router.post('/campaigns', ...admin, validate(createCampaignSchema), crmController.createCampaign);
router.put('/campaigns/:id', ...admin, validate(updateCampaignSchema), crmController.updateCampaign);
router.delete('/campaigns/:id', ...admin, validate(crmIdParamSchema), crmController.deleteCampaign);
router.post('/campaigns/:id/launch', ...admin, validate(crmIdParamSchema), crmController.launchCampaign);

// ── Communications ─────────────────────────────────────────────
router.get('/communications', ...admin, crmController.listCommunications);
router.post('/communications', ...admin, validate(sendCommunicationSchema), crmController.sendCommunication);

// ── Automated Guest Journey ────────────────────────────────────
router.get('/journey', ...admin, crmController.listJourneySteps);
router.put('/journey/:id', ...admin, validate(updateJourneyStepSchema), crmController.updateJourneyStep);
router.post('/journey/run', ...admin, crmController.runJourneyRunner);

// ── Review Requests (Admin) ────────────────────────────────────
router.get('/review-requests', ...admin, crmController.listReviewRequests);
router.post('/review-requests', ...admin, validate(createReviewRequestSchema), crmController.createReviewRequest);

export default router;
