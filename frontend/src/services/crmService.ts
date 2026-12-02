import { api } from './api';
import type { ApiResponse } from './api';

export type VipLevel = 'none' | 'silver' | 'gold' | 'platinum';
export type CommChannel = 'email' | 'whatsapp' | 'sms';
export type CommDirection = 'outbound' | 'inbound';
export type CommStatus = 'queued' | 'sent' | 'failed' | 'skipped';
export type CampaignType = 'promotional' | 'birthday' | 'anniversary' | 'winback' | 'review' | 'custom';
export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled';
export type JourneyAnchor = 'booking_confirmed' | 'checkin' | 'checkout';
export type ReviewRequestStatus = 'sent' | 'clicked' | 'completed' | 'expired';

export type CorporateProfile = {
  id: number;
  companyName: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  taxId?: string | null;
  negotiatedRate?: number | string | null;
  billingNotes?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { guests: number };
  guests?: any[];
};

export type GuestPreference = {
  id: number;
  guestId: number;
  category: string;
  value: string;
  notes?: string | null;
  createdAt: string;
};

export type GuestTag = {
  id: number;
  guestId: number;
  tag: string;
  createdAt: string;
};

export type SegmentRule = {
  field:
    | 'totalBookings'
    | 'totalSpent'
    | 'vipLevel'
    | 'isCorporate'
    | 'marketingOptIn'
    | 'whatsappOptIn'
    | 'country'
    | 'daysSinceLastStay'
    | 'tag';
  op: 'eq' | 'neq' | 'gte' | 'lte' | 'in' | 'contains';
  value: string | number | boolean | Array<string | number>;
};

export type GuestSegment = {
  id: number;
  name: string;
  description?: string | null;
  rules: SegmentRule[];
  isSystem: boolean;
  matchedCount?: number;
  createdAt: string;
  updatedAt: string;
  _count?: { campaigns: number };
};

export type CommunicationLog = {
  id: number;
  guestId?: number | null;
  bookingId?: number | null;
  campaignId?: number | null;
  channel: CommChannel;
  direction: CommDirection;
  category?: string | null;
  template?: string | null;
  subject?: string | null;
  body?: string | null;
  status: CommStatus;
  journeyStage?: string | null;
  providerRef?: string | null;
  errorMessage?: string | null;
  sentBy?: string | null;
  sentAt: string;
  guest?: { id: number; firstName: string; lastName: string; email: string; phone: string } | null;
  campaign?: { id: number; name: string } | null;
};

export type Campaign = {
  id: number;
  name: string;
  type: CampaignType;
  channel: CommChannel;
  segmentId?: number | null;
  subject?: string | null;
  content: string;
  templateName?: string | null;
  templateLanguage?: string | null;
  status: CampaignStatus;
  scheduledAt?: string | null;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
  segment?: { id: number; name: string } | null;
  communications?: CommunicationLog[];
};

export type JourneyStep = {
  id: number;
  key: string;
  name: string;
  description?: string | null;
  channel: CommChannel;
  anchor: JourneyAnchor;
  offsetHours: number;
  subject?: string | null;
  content?: string | null;
  templateName?: string | null;
  templateLanguage?: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type ReviewRequest = {
  id: number;
  guestId: number;
  bookingId?: number | null;
  channel: CommChannel;
  status: ReviewRequestStatus;
  token: string;
  rating?: number | null;
  sentAt: string;
  respondedAt?: string | null;
  reviewUrl?: string;
  guest?: { id: number; firstName: string; lastName: string; email: string; phone: string };
};

export type CrmOverview = {
  kpis: {
    totalGuests: number;
    vipGuests: number;
    corporateGuests: number;
    corporateProfiles: number;
    marketingOptInCount: number;
    whatsappOptInCount: number;
    activeCampaigns: number;
    sentMessagesCount: number;
    completedReviewRequests: number;
    pendingReviewRequests: number;
    averageReviewRating: number;
  };
  upcomingMilestones: Array<{
    guestId: number;
    guestName: string;
    email: string;
    vipLevel: VipLevel;
    type: 'birthday' | 'anniversary';
    date: string;
  }>;
  recentCommunications: CommunicationLog[];
};

export type Guest360 = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  dateOfBirth?: string | null;
  anniversaryDate?: string | null;
  vipLevel: VipLevel;
  isCorporate: boolean;
  corporateId?: number | null;
  preferencesNote?: string | null;
  internalNotes?: string | null;
  marketingOptIn: boolean;
  whatsappOptIn: boolean;
  consentSource?: string | null;
  consentUpdatedAt?: string | null;
  totalSpent: number | string;
  totalBookings: number;
  corporateProfile?: CorporateProfile | null;
  preferenceItems: GuestPreference[];
  tags: GuestTag[];
  communications: CommunicationLog[];
  reviewRequests: ReviewRequest[];
  reviews: any[];
  bookings: any[];
  statistics: {
    totalSpent: number;
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    activeBookings: number;
    lastVisitDate: string | null;
    daysSinceLastStay: number | null;
  };
};

export const crmService = {
  // Overview
  getOverview: (): Promise<ApiResponse<CrmOverview>> =>
    api.get<ApiResponse<CrmOverview>>('/crm/overview'),

  // Guest 360
  getGuest360: (id: number): Promise<ApiResponse<Guest360>> =>
    api.get<ApiResponse<Guest360>>(`/crm/guests/${id}`),

  updateGuestCrm: (
    id: number,
    data: Partial<{
      dateOfBirth: string | null;
      anniversaryDate: string | null;
      vipLevel: VipLevel;
      isCorporate: boolean;
      corporateId: number | null;
      preferencesNote: string | null;
      internalNotes: string | null;
      marketingOptIn: boolean;
      whatsappOptIn: boolean;
      consentSource: string | null;
    }>
  ): Promise<ApiResponse<Guest360>> => api.put<ApiResponse<Guest360>>(`/crm/guests/${id}`, data),

  addPreference: (
    guestId: number,
    data: { category: string; value: string; notes?: string | null }
  ): Promise<ApiResponse<GuestPreference>> =>
    api.post<ApiResponse<GuestPreference>>(`/crm/guests/${guestId}/preferences`, data),

  deletePreference: (guestId: number, prefId: number): Promise<ApiResponse<void>> =>
    api.delete<ApiResponse<void>>(`/crm/guests/${guestId}/preferences/${prefId}`),

  addTag: (guestId: number, tag: string): Promise<ApiResponse<GuestTag>> =>
    api.post<ApiResponse<GuestTag>>(`/crm/guests/${guestId}/tags`, { tag }),

  removeTag: (guestId: number, tag: string): Promise<ApiResponse<void>> =>
    api.delete<ApiResponse<void>>(`/crm/guests/${guestId}/tags/${encodeURIComponent(tag)}`),

  // Corporate Profiles
  listCorporates: (params?: { search?: string; isActive?: boolean; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.isActive !== undefined) q.set('isActive', String(params.isActive));
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return api.get<ApiResponse<{ corporates: CorporateProfile[]; pagination: any }>>(
      `/crm/corporates${qs ? `?${qs}` : ''}`
    );
  },

  createCorporate: (data: Partial<CorporateProfile> & { companyName: string }) =>
    api.post<ApiResponse<CorporateProfile>>('/crm/corporates', data),

  updateCorporate: (id: number, data: Partial<CorporateProfile>) =>
    api.put<ApiResponse<CorporateProfile>>(`/crm/corporates/${id}`, data),

  deleteCorporate: (id: number) => api.delete<ApiResponse<void>>(`/crm/corporates/${id}`),

  // Segments
  listSegments: (): Promise<ApiResponse<GuestSegment[]>> =>
    api.get<ApiResponse<GuestSegment[]>>('/crm/segments'),

  createSegment: (data: { name: string; description?: string | null; rules: SegmentRule[] }) =>
    api.post<ApiResponse<GuestSegment>>('/crm/segments', data),

  updateSegment: (id: number, data: { name?: string; description?: string | null; rules?: SegmentRule[] }) =>
    api.put<ApiResponse<GuestSegment>>(`/crm/segments/${id}`, data),

  deleteSegment: (id: number) => api.delete<ApiResponse<void>>(`/crm/segments/${id}`),

  previewSegmentById: (id: number, params?: { channel?: CommChannel; respectConsent?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.channel) q.set('channel', params.channel);
    if (params?.respectConsent !== undefined) q.set('respectConsent', String(params.respectConsent));
    const qs = q.toString();
    return api.get<ApiResponse<{ segment: GuestSegment; totalMatched: number; guests: any[] }>>(
      `/crm/segments/${id}/preview${qs ? `?${qs}` : ''}`
    );
  },

  previewSegmentRules: (data: {
    rules: SegmentRule[];
    channel?: CommChannel;
    respectConsent?: boolean;
  }) => api.post<ApiResponse<{ totalMatched: number; guests: any[] }>>('/crm/segments/preview', data),

  // Campaigns
  listCampaigns: (params?: { status?: CampaignStatus; channel?: CommChannel; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.channel) q.set('channel', params.channel);
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return api.get<ApiResponse<{ campaigns: Campaign[]; pagination: any }>>(
      `/crm/campaigns${qs ? `?${qs}` : ''}`
    );
  },

  createCampaign: (data: Partial<Campaign> & { name: string; content: string }) =>
    api.post<ApiResponse<Campaign>>('/crm/campaigns', data),

  updateCampaign: (id: number, data: Partial<Campaign>) =>
    api.put<ApiResponse<Campaign>>(`/crm/campaigns/${id}`, data),

  deleteCampaign: (id: number) => api.delete<ApiResponse<void>>(`/crm/campaigns/${id}`),

  launchCampaign: (id: number) =>
    api.post<ApiResponse<Campaign>>(`/crm/campaigns/${id}/launch`, {}),

  // Communications
  listCommunications: (params?: {
    guestId?: number;
    channel?: CommChannel;
    status?: CommStatus;
    page?: number;
    limit?: number;
  }) => {
    const q = new URLSearchParams();
    if (params?.guestId) q.set('guestId', String(params.guestId));
    if (params?.channel) q.set('channel', params.channel);
    if (params?.status) q.set('status', params.status);
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return api.get<ApiResponse<{ logs: CommunicationLog[]; pagination: any }>>(
      `/crm/communications${qs ? `?${qs}` : ''}`
    );
  },

  sendCommunication: (data: {
    guestId: number;
    bookingId?: number;
    channel: CommChannel;
    subject?: string;
    body: string;
    category?: string;
  }) => api.post<ApiResponse<CommunicationLog>>('/crm/communications', data),

  // Journey
  listJourneySteps: (): Promise<ApiResponse<JourneyStep[]>> =>
    api.get<ApiResponse<JourneyStep[]>>('/crm/journey'),

  updateJourneyStep: (id: number, data: Partial<JourneyStep>) =>
    api.put<ApiResponse<JourneyStep>>(`/crm/journey/${id}`, data),

  runJourneyRunner: () =>
    api.post<ApiResponse<{ journey: { processed: number; sent: number }; campaignsLaunched: number }>>(
      '/crm/journey/run',
      {}
    ),

  // Review Requests
  listReviewRequests: (params?: { status?: ReviewRequestStatus; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return api.get<ApiResponse<{ requests: ReviewRequest[]; pagination: any }>>(
      `/crm/review-requests${qs ? `?${qs}` : ''}`
    );
  },

  createReviewRequest: (data: { guestId: number; bookingId?: number; channel?: CommChannel }) =>
    api.post<ApiResponse<ReviewRequest>>('/crm/review-requests', data),

  getPublicReviewRequest: (token: string) =>
    api.get<ApiResponse<any>>(`/crm/review-requests/public/${encodeURIComponent(token)}`),

  submitPublicReview: (token: string, data: { rating: number; comment?: string }) =>
    api.post<ApiResponse<any>>(`/crm/review-requests/public/${encodeURIComponent(token)}`, data),
};
