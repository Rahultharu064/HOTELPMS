"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crmController_1 = require("../controllers/crmController");
const validateMiddleware_1 = require("../middlewares/validateMiddleware");
const adminAuthMiddleware_1 = require("../middlewares/adminAuthMiddleware");
const crmValidation_1 = require("../validation/crmValidation");
const router = (0, express_1.Router)();
const roles = ['superadmin', 'admin', 'manager', 'front_office'];
const admin = [adminAuthMiddleware_1.authenticateAdmin, (0, adminAuthMiddleware_1.authorizeRoles)(...roles)];
// ── Public review-request endpoints (token-authenticated) ──────
router.get('/review-requests/public/:token', (0, validateMiddleware_1.validate)(crmValidation_1.publicReviewTokenSchema), crmController_1.crmController.getPublicReviewRequest);
router.post('/review-requests/public/:token', (0, validateMiddleware_1.validate)(crmValidation_1.submitPublicReviewSchema), crmController_1.crmController.submitPublicReview);
// ── CRM Overview ───────────────────────────────────────────────
router.get('/overview', ...admin, crmController_1.crmController.getOverview);
// ── Guest 360, Preferences & Tags ──────────────────────────────
router.get('/guests/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.getGuest360);
router.put('/guests/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateGuestCrmSchema), crmController_1.crmController.updateGuestCrm);
router.post('/guests/:id/preferences', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.addGuestPreferenceSchema), crmController_1.crmController.addPreference);
router.put('/guests/:id/preferences/:prefId', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateGuestPreferenceSchema), crmController_1.crmController.updatePreference);
router.delete('/guests/:id/preferences/:prefId', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.guestPrefIdParamSchema), crmController_1.crmController.deletePreference);
router.post('/guests/:id/tags', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.addGuestTagSchema), crmController_1.crmController.addTag);
router.delete('/guests/:id/tags/:tag', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.guestTagParamSchema), crmController_1.crmController.removeTag);
// ── Corporate Profiles ─────────────────────────────────────────
router.get('/corporates', ...admin, crmController_1.crmController.listCorporates);
router.get('/corporates/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.getCorporate);
router.post('/corporates', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.createCorporateSchema), crmController_1.crmController.createCorporate);
router.put('/corporates/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateCorporateSchema), crmController_1.crmController.updateCorporate);
router.delete('/corporates/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.deleteCorporate);
// ── Segments ───────────────────────────────────────────────────
router.get('/segments', ...admin, crmController_1.crmController.listSegments);
router.post('/segments', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.createSegmentSchema), crmController_1.crmController.createSegment);
router.post('/segments/preview', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.previewSegmentRulesSchema), crmController_1.crmController.previewSegmentRules);
router.get('/segments/:id/preview', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.previewSegmentById);
router.put('/segments/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateSegmentSchema), crmController_1.crmController.updateSegment);
router.delete('/segments/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.deleteSegment);
// ── Campaigns ──────────────────────────────────────────────────
router.get('/campaigns', ...admin, crmController_1.crmController.listCampaigns);
router.get('/campaigns/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.getCampaign);
router.post('/campaigns', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.createCampaignSchema), crmController_1.crmController.createCampaign);
router.put('/campaigns/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateCampaignSchema), crmController_1.crmController.updateCampaign);
router.delete('/campaigns/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.deleteCampaign);
router.post('/campaigns/:id/launch', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.crmIdParamSchema), crmController_1.crmController.launchCampaign);
// ── Communications ─────────────────────────────────────────────
router.get('/communications', ...admin, crmController_1.crmController.listCommunications);
router.post('/communications', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.sendCommunicationSchema), crmController_1.crmController.sendCommunication);
// ── Automated Guest Journey ────────────────────────────────────
router.get('/journey', ...admin, crmController_1.crmController.listJourneySteps);
router.put('/journey/:id', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.updateJourneyStepSchema), crmController_1.crmController.updateJourneyStep);
router.post('/journey/run', ...admin, crmController_1.crmController.runJourneyRunner);
// ── Review Requests (Admin) ────────────────────────────────────
router.get('/review-requests', ...admin, crmController_1.crmController.listReviewRequests);
router.post('/review-requests', ...admin, (0, validateMiddleware_1.validate)(crmValidation_1.createReviewRequestSchema), crmController_1.crmController.createReviewRequest);
exports.default = router;
//# sourceMappingURL=crmRoute.js.map