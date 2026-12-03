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

  it("drops destination UTMs when inbound UTMs exist, avoiding mixed attribution", () => {
    const result = new URL(
      addTrackingParameters(
        "https://wellspot.com.br/?utm_source=old&utm_medium=old&UTM_CAMPAIGN=old",
        "?utm_source=instagram",
      ),
    );

    expect(result.searchParams.get("utm_source")).toBe("instagram");
    expect(result.searchParams.has("utm_medium")).toBe(false);
    expect(result.searchParams.has("UTM_CAMPAIGN")).toBe(false);
  });

  it("normalizes inbound UTM keys to lowercase and trims values", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/", "?UTM_Source=%20instagram%20"),
    );

    expect(result.searchParams.get("utm_source")).toBe("instagram");
    expect(result.searchParams.has("UTM_Source")).toBe(false);
  });

  it("ignores unknown utm_* parameters", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/", "?utm_foo=bar&utm_source=instagram"),
    );

    expect(result.searchParams.has("utm_foo")).toBe(false);
    expect(result.searchParams.get("utm_source")).toBe("instagram");
  });

  it("adds generic defaults only when no inbound UTMs are present", () => {
    const result = new URL(
      addTrackingParameters("https://wellspot.com.br/clinicas?category=medical", "?utm_foo=bar"),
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
    const result = new URL(addTrackingParameters("https://wellspot.com.br/?utm_source=", ""));

    expect(result.searchParams.get("utm_source")).toBe("wellspot_mkt");
    expect(result.searchParams.get("utm_medium")).toBe("referral");
    expect(result.searchParams.get("utm_campaign")).toBe("link_hub");
  });

  it("leaves third-party links untouched", () => {
    const whatsapp = "https://wa.me/5581920090013";
    const instagram = "https://www.instagram.com/wellspot.saude/";

    expect(addTrackingParameters(whatsapp, "?utm_source=instagram")).toBe(whatsapp);
    expect(addTrackingParameters(instagram, "")).toBe(instagram);
  });
});
