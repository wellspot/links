import { describe, expect, it } from "vitest";

import { addTrackingParameters } from "../lib/utm";

describe("addTrackingParameters", () => {
  it("propagates inbound UTMs and preserves destination query parameters", () => {
    const result = new URL(
      addTrackingParameters(
        "https://wellspot.com.br/anunciar?plan=premium&utm_source=old",
        "?utm_source=instagram&utm_campaign=profile",
      ),
    );

    expect(result.searchParams.get("plan")).toBe("premium");
    expect(result.searchParams.get("utm_source")).toBe("instagram");
    expect(result.searchParams.get("utm_campaign")).toBe("profile");
    expect(result.searchParams.has("utm_medium")).toBe(false);
  });

  it("adds generic defaults only when no inbound UTMs are present", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/clinicas?category=medical", ""),
    );

    expect(result.searchParams.get("category")).toBe("medical");
    expect(result.searchParams.get("utm_source")).toBe("wellspot_mkt");
    expect(result.searchParams.get("utm_medium")).toBe("referral");
    expect(result.searchParams.get("utm_campaign")).toBe("link_hub");
  });

  it("does not replace destination UTMs with generic defaults", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/?utm_source=destination", "?"),
    );

    expect(result.searchParams.get("utm_source")).toBe("destination");
    expect(result.searchParams.get("utm_medium")).toBe("referral");
    expect(result.searchParams.get("utm_campaign")).toBe("link_hub");
  });

  it("fills blank destination UTMs with generic defaults", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/?utm_source=", ""),
    );

    expect(result.searchParams.get("utm_source")).toBe("wellspot_mkt");
    expect(result.searchParams.get("utm_medium")).toBe("referral");
    expect(result.searchParams.get("utm_campaign")).toBe("link_hub");
  });
});
