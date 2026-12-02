import { Request, Response } from 'express';
export declare class CrmController {
    getOverview: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getGuest360: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateGuestCrm: (req: Request, res: Response, next: import("express").NextFunction) => void;
    addPreference: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updatePreference: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deletePreference: (req: Request, res: Response, next: import("express").NextFunction) => void;
    addTag: (req: Request, res: Response, next: import("express").NextFunction) => void;
    removeTag: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listCorporates: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getCorporate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createCorporate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateCorporate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteCorporate: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listSegments: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createSegment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateSegment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteSegment: (req: Request, res: Response, next: import("express").NextFunction) => void;
    previewSegmentById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    previewSegmentRules: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listCampaigns: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getCampaign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createCampaign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateCampaign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    deleteCampaign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    launchCampaign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listCommunications: (req: Request, res: Response, next: import("express").NextFunction) => void;
    sendCommunication: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listJourneySteps: (req: Request, res: Response, next: import("express").NextFunction) => void;
    updateJourneyStep: (req: Request, res: Response, next: import("express").NextFunction) => void;
    runJourneyRunner: (req: Request, res: Response, next: import("express").NextFunction) => void;
    listReviewRequests: (req: Request, res: Response, next: import("express").NextFunction) => void;
    createReviewRequest: (req: Request, res: Response, next: import("express").NextFunction) => void;
    getPublicReviewRequest: (req: Request, res: Response, next: import("express").NextFunction) => void;
    submitPublicReview: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
export declare const crmController: CrmController;
//# sourceMappingURL=crmController.d.ts.map