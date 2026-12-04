import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentType, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// HeadContent and Scripts need a live router; the shell's own markup is what is under test.
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  HeadContent: () => null,
  Scripts: () => null,
}));

const { Route } = await import("@/routes/__root");

type Tag = Partial<Record<"name" | "property" | "content" | "rel" | "href", string>>;
type Head = { meta: Tag[]; links: Tag[] };

// The root's head() reads nothing from its context.
const head = (Route.options.head as unknown as () => Head)();
const publicFile = (href: string) => resolve(__dirname, "../../public", href.replace(/^\//, ""));

function metaContent(key: string) {
  return head.meta.find((tag) => tag.name === key || tag.property === key)?.content;
}

describe("Root head", () => {
  it("names WellSpot, not the Lovable template", () => {
    expect(metaContent("author")).toBe("WellSpot");
    expect(metaContent("og:site_name")).toBe("WellSpot");
    expect(metaContent("og:locale")).toBe("pt_BR");
    expect(metaContent("apple-mobile-web-app-title")).toBe("WellSpot");
    expect(metaContent("theme-color")).toBe("#001f5b");
    expect(metaContent("twitter:site")).toBeUndefined();
    expect(JSON.stringify(head)).not.toMatch(/lovable/i);
  });

  it("leaves the preview image to each page", () => {
    expect(metaContent("og:image")).toBeUndefined();
    expect(metaContent("twitter:image")).toBeUndefined();
  });

  it("links the favicon, SVG icon, apple touch icon and manifest, all served from public/", () => {
    const icons = head.links.filter((link) => link.rel !== "stylesheet");

    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rel: "icon", href: "/favicon.ico", sizes: "48x48" }),
        expect.objectContaining({ rel: "icon", href: "/icon.svg", type: "image/svg+xml" }),
        expect.objectContaining({ rel: "apple-touch-icon", href: "/apple-icon.png" }),
        expect.objectContaining({ rel: "manifest", href: "/manifest.webmanifest" }),
      ]),
    );
    for (const { href = "" } of icons) expect(existsSync(publicFile(href)), href).toBe(true);
  });

  it("has a manifest of its own whose icons all exist", () => {
    const manifest = JSON.parse(readFileSync(publicFile("/manifest.webmanifest"), "utf8"));

    expect(manifest).toMatchObject({
      short_name: "WellSpot",
      name: "WellSpot | Links e contatos",
      start_url: "/",
      lang: "pt-BR",
      theme_color: "#001f5b",
      background_color: "#ffffff",
    });
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const { src } of manifest.icons) expect(existsSync(publicFile(src)), src).toBe(true);
  });

  it("declares the page as Brazilian Portuguese", () => {
    const { shellComponent: Shell } = Route.options as unknown as {
      shellComponent: ComponentType<{ children: ReactNode }>;
    };

    expect(renderToStaticMarkup(<Shell>{null}</Shell>)).toMatch(/^<html lang="pt-BR">/);
  });
});
