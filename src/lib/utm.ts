const trackedHosts = new Set(["wellspot.com.br", "www.wellspot.com.br"]);

const supportedUtmKeys = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
]);

const fallbackUtms = {
  utm_source: "wellspot_mkt",
  utm_medium: "referral",
  utm_campaign: "link_hub",
};

function getIncomingUtms(search: string): [string, string][] {
  const utms = new Map<string, string>();

  new URLSearchParams(search).forEach((value, rawKey) => {
    const key = rawKey.toLowerCase();
    const trimmedValue = value.trim();
    if (supportedUtmKeys.has(key) && trimmedValue !== "") {
      utms.set(key, trimmedValue);
    }
  });

  return Array.from(utms.entries());
}

/**
 * Adds UTM parameters to links that point to WellSpot.
 *
 * - Incoming UTMs (from the current page URL) replace every UTM already on the
 *   destination, so attribution is never a mix of two campaigns.
 * - Without incoming UTMs, generic link-hub defaults fill only missing/blank keys.
 * - Third-party links (WhatsApp, Instagram, ...) are returned unchanged.
 */
export function addTrackingParameters(href: string, search: string): string {
  const url = new URL(href);
  if (!trackedHosts.has(url.hostname)) return href;

  const incomingUtms = getIncomingUtms(search);

  if (incomingUtms.length > 0) {
    Array.from(url.searchParams.keys())
      .filter((key) => key.toLowerCase().startsWith("utm_"))
      .forEach((key) => url.searchParams.delete(key));
    incomingUtms.forEach(([key, value]) => url.searchParams.set(key, value));
  } else {
    Object.entries(fallbackUtms).forEach(([key, value]) => {
      if (!url.searchParams.get(key)?.trim()) {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.toString();
}
