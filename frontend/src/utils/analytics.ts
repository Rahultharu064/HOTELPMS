// Google Analytics 4 + conversion tracking.
// Enabled only when VITE_GA_MEASUREMENT_ID is provided at build time.
// When unset, all helpers are safe no-ops so the app works without GA configured.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();

export const isAnalyticsEnabled = (): boolean => Boolean(GA_MEASUREMENT_ID);

let initialized = false;

/** Inject the gtag.js script and bootstrap the dataLayer. Safe to call once at startup. */
export const initAnalytics = (): void => {
  if (!GA_MEASUREMENT_ID || initialized || typeof window === 'undefined') return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    (window.dataLayer as unknown[]).push(args);
  };
  window.gtag('js', new Date());
  // Manual page-view tracking (SPA) — disable the automatic initial hit.
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
};

/** Track an SPA navigation as a page_view. */
export const trackPageView = (path: string, title?: string): void => {
  if (!isAnalyticsEnabled() || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title ?? document.title,
    page_location: window.location.href,
  });
};

/** Track an arbitrary GA4 event. */
export const trackEvent = (name: string, params: Record<string, unknown> = {}): void => {
  if (!isAnalyticsEnabled() || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
};

/** Conversion event fired when a booking is confirmed/paid. */
export const trackBookingConversion = (params: {
  bookingNumber?: string;
  value?: number;
  currency?: string;
  roomType?: string;
  guests?: number;
  nights?: number;
}): void => {
  trackEvent('purchase', {
    transaction_id: params.bookingNumber,
    value: params.value,
    currency: params.currency ?? 'NPR',
    items: params.roomType
      ? [
          {
            item_id: params.roomType,
            item_name: params.roomType,
            quantity: params.nights ?? 1,
            price: params.value,
          },
        ]
      : undefined,
    guests: params.guests,
  });
};
