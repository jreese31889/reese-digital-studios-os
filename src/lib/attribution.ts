/**
 * Attribution Utility
 * Captures UTM parameters and referrer information to track lead sources.
 */

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landing_page?: string;
}

const STORAGE_KEY = 'rds_attribution';

export const captureAttribution = () => {
  if (typeof window === 'undefined') return;

  const urlParams = new URLSearchParams(window.location.search);
  const utm_source = urlParams.get('utm_source');
  
  // Only capture if there are new UTM tags or if we don't have any stored yet
  if (utm_source || !sessionStorage.getItem(STORAGE_KEY)) {
    const data: AttributionData = {
      utm_source: utm_source || undefined,
      utm_medium: urlParams.get('utm_medium') || undefined,
      utm_campaign: urlParams.get('utm_campaign') || undefined,
      utm_content: urlParams.get('utm_content') || undefined,
      utm_term: urlParams.get('utm_term') || undefined,
      referrer: document.referrer || undefined,
      landing_page: window.location.pathname
    };

    // Filter out undefined values
    const cleanData = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined)
    );

    if (Object.keys(cleanData).length > 0) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...getStoredAttribution(),
        ...cleanData,
        timestamp: Date.now()
      }));
    }
  }
};

export const getStoredAttribution = (): AttributionData => {
  if (typeof window === 'undefined') return {};
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
};
