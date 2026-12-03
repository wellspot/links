import { beforeEach, describe, expect, it } from "vitest";

import { initAnalytics, trackPageView } from "../lib/analytics";

type TestWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
  wellspotGaInitialized?: boolean;
  wellspotGaLastTrackedPage?: string;
};

const testWindow = window as TestWindow;
const dataLayerCalls = () => (testWindow.dataLayer ?? []).map((entry) => Array.from(entry));
const pageViews = () =>
  dataLayerCalls().filter(([type, name]) => type === "event" && name === "page_view");

describe("analytics", () => {
  beforeEach(() => {
    delete testWindow.dataLayer;
    delete testWindow.gtag;
    delete testWindow.wellspotGaInitialized;
    delete testWindow.wellspotGaLastTrackedPage;
    document.head.querySelectorAll("script[data-wellspot-ga]").forEach((el) => el.remove());
    document.title = "WellSpot";
  });

  it("injects the gtag script and configures GA4 without automatic page views", () => {
    initAnalytics("G-TEST123");

    const scripts = document.head.querySelectorAll("script[data-wellspot-ga]");
    expect(scripts).toHaveLength(1);
    expect((scripts[0] as HTMLScriptElement).src).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-TEST123",
    );
    expect((scripts[0] as HTMLScriptElement).async).toBe(true);

    const calls = dataLayerCalls();
    expect(calls[0]?.[0]).toBe("js");
    expect(calls[0]?.[1]).toBeInstanceOf(Date);
    expect(calls[1]).toEqual(["config", "G-TEST123", { send_page_view: false }]);
  });

  it("pushes the original arguments object, as gtag.js expects", () => {
    initAnalytics("G-TEST123");

    expect(Object.prototype.toString.call(testWindow.dataLayer?.[0])).toBe("[object Arguments]");
  });

  it("is idempotent across repeated calls (e.g. React StrictMode)", () => {
    initAnalytics("G-TEST123");
    initAnalytics("G-TEST123");

    expect(document.head.querySelectorAll("script[data-wellspot-ga]")).toHaveLength(1);
    expect(dataLayerCalls().filter(([type]) => type === "config")).toHaveLength(1);
  });

  it("keeps an existing gtag function", () => {
    const calls: unknown[][] = [];
    testWindow.gtag = (...args: unknown[]) => calls.push(args);

    initAnalytics("G-TEST123");

    expect(calls.map(([type]) => type)).toEqual(["js", "config"]);
  });

  it("tracks page views with path, location and title", () => {
    initAnalytics("G-TEST123");
    document.title = "Links";

    trackPageView("/?utm_source=instagram");

    expect(pageViews()).toEqual([
      [
        "event",
        "page_view",
        {
          page_path: "/?utm_source=instagram",
          page_location: `${window.location.origin}/?utm_source=instagram`,
          page_title: "Links",
        },
      ],
    ]);
  });

  it("skips consecutive duplicate page views but tracks new paths", () => {
    initAnalytics("G-TEST123");

    trackPageView("/");
    trackPageView("/");
    trackPageView("/outra");
    trackPageView("/");

    expect(pageViews().map(([, , params]) => (params as { page_path: string }).page_path)).toEqual([
      "/",
      "/outra",
      "/",
    ]);
  });

  it("does nothing before GA is initialized", () => {
    expect(() => trackPageView("/")).not.toThrow();
    expect(testWindow.dataLayer).toBeUndefined();
  });
});
