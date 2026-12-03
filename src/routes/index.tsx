import { createFileRoute, useLocation } from "@tanstack/react-router";
import { Megaphone, Search, Globe, MessageCircle, Instagram, ArrowUpRight } from "lucide-react";
import logo from "@/assets/wellspot-icon.svg.asset.json";
import { addTrackingParameters } from "@/lib/utm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WellSpot | Links e contatos" },
      {
        name: "description",
        content:
          "Anuncie seu espaço, encontre consultórios e fale com a WellSpot pelo WhatsApp ou Instagram.",
      },
      { property: "og:title", content: "WellSpot | Links e contatos" },
      {
        property: "og:description",
        content: "Anuncie seu espaço, encontre consultórios e fale com a WellSpot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://wellspot.com.br/og-wellspot.png" },
      { name: "twitter:image", content: "https://wellspot.com.br/og-wellspot.png" },
    ],
  }),
  component: Index,
});

const links = [
  {
    label: "Anunciar meu espaço",
    href: "https://wellspot.com.br/anunciar",
    icon: Megaphone,
    highlight: true,
  },
  { label: "Buscar espaço para atender", href: "https://wellspot.com.br/clinicas", icon: Search },
  { label: "WellSpot", href: "https://wellspot.com.br", icon: Globe },
  { label: "WhatsApp", href: "https://wa.me/5581920090013", icon: MessageCircle },
  { label: "Instagram", href: "https://www.instagram.com/wellspot.saude/", icon: Instagram },
];

function Index() {
  const search = useLocation({ select: (location) => location.searchStr });

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-5 py-14">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-brand-gradient opacity-20 blur-3xl" />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-card shadow-brand">
          <img src={logo.url} alt="Logo WellSpot" className="h-16 w-16" />
        </div>
        <h1 className="mt-5 font-display text-3xl leading-none tracking-tight text-navy">
          <span className="font-extrabold">Well</span>
          <span className="font-normal">Spot</span>
        </h1>
        <p className="mt-2 text-center text-muted-foreground">
          Consultórios e espaços de saúde para locação por turno.
        </p>
        <nav className="mt-10 flex w-full flex-col gap-3">
          {links.map(({ label, href, icon: Icon, highlight }) => (
            <a
              key={href}
              href={addTrackingParameters(href, search)}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex items-center gap-4 rounded-2xl px-5 py-4 font-semibold transition-all hover:-translate-y-0.5 hover:shadow-brand ${
                highlight
                  ? "bg-brand-action font-bold text-brand-action-foreground"
                  : "border border-border bg-card text-card-foreground"
              }`}
            >
              <Icon className={`h-5 w-5 ${highlight ? "" : "text-primary"}`} />
              <span className="flex-1">{label}</span>
              <ArrowUpRight className="h-4 w-4 opacity-50 transition-opacity group-hover:opacity-100" />
            </a>
          ))}
        </nav>
        <p className="mt-12 text-xs text-muted-foreground">© {new Date().getFullYear()} WellSpot</p>
      </div>
    </main>
  );
}
