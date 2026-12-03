import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Route as IndexRoute } from "@/routes/index";

// Render only the link hub page inside a minimal router, so the test does not
// depend on the real root document (stylesheets, analytics, etc.).
async function renderIndex(url: string) {
  const Index = IndexRoute.options.component!;
  const rootRoute = createRootRoute({ component: Outlet });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Index });
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });

  render(<RouterProvider router={router} />);
  await screen.findByText("Anunciar meu espaço");
}

const hrefOf = (label: string) => screen.getByText(label).closest("a")?.getAttribute("href") ?? "";

describe("Index page links", () => {
  it("adds default UTMs to WellSpot links when the visit has none", async () => {
    await renderIndex("/");

    const url = new URL(hrefOf("Anunciar meu espaço"));
    expect(url.origin + url.pathname).toBe("https://wellspot.com.br/anunciar");
    expect(url.searchParams.get("utm_source")).toBe("wellspot_mkt");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect(url.searchParams.get("utm_campaign")).toBe("link_hub");
  });

  it("propagates the visit's UTMs to every WellSpot link", async () => {
    await renderIndex("/?utm_source=instagram&utm_medium=bio&utm_campaign=dezembro");

    for (const label of ["Anunciar meu espaço", "Buscar espaço para atender"]) {
      const url = new URL(hrefOf(label));
      expect(url.searchParams.get("utm_source")).toBe("instagram");
      expect(url.searchParams.get("utm_medium")).toBe("bio");
      expect(url.searchParams.get("utm_campaign")).toBe("dezembro");
    }
  });

  it("keeps WhatsApp and Instagram links unchanged", async () => {
    await renderIndex("/?utm_source=instagram");

    expect(hrefOf("WhatsApp")).toBe("https://wa.me/5581920090013");
    expect(hrefOf("Instagram")).toBe("https://www.instagram.com/wellspot.saude/");
  });
});
