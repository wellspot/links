const fallbackUtms = {
  utm_source: "wellspot_mkt",
  utm_medium: "referral",
  utm_campaign: "link_hub",
};

export function addTrackingParameters(href: string, search: string): string {
  const url = new URL(href);
  const incomingUtms = Array.from(new URLSearchParams(search).entries()).filter(
    ([key, value]) => key.startsWith("utm_") && value.trim() !== "",
  );

  if (incomingUtms.length > 0) {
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
