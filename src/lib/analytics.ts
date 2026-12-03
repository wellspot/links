export const DEFAULT_GA_MEASUREMENT_ID = "G-SCBEFR51KM";

type AnalyticsWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
  wellspotGaInitialized?: boolean;
  wellspotGaLastTrackedPage?: string;
};

const getAnalyticsWindow = () => window as AnalyticsWindow;

/** Loads gtag.js once and configures GA4 with automatic page views disabled. */
export function initAnalytics(measurementId: string): void {
  const analyticsWindow = getAnalyticsWindow();
  if (analyticsWindow.wellspotGaInitialized) return;

  analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? [];
  analyticsWindow.gtag =
    analyticsWindow.gtag ??
    function () {
      // gtag.js requires the original `arguments` object, not a rest array.
      // eslint-disable-next-line prefer-rest-params
      analyticsWindow.dataLayer?.push(arguments);
    };

  if (!document.querySelector("script[data-wellspot-ga]")) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute("data-wellspot-ga", "true");
    document.head.appendChild(script);
  }

  analyticsWindow.gtag("js", new Date());
  analyticsWindow.gtag("config", measurementId, { send_page_view: false });
  analyticsWindow.wellspotGaInitialized = true;
}

/** Sends a GA4 page_view, skipping consecutive duplicates of the same path. */
export function trackPageView(path: string): void {
  const analyticsWindow = getAnalyticsWindow();
  if (path === analyticsWindow.wellspotGaLastTrackedPage) return;
  analyticsWindow.wellspotGaLastTrackedPage = path;
  analyticsWindow.gtag?.("event", "page_view", {
    page_path: path,
    page_location: `${window.location.origin}${path}`,
    page_title: document.title,
  });
}
