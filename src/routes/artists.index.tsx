import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchMarketplaceArtists, formatTHB } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";
import { DemoBadge } from "@/components/site";

export const Route = createFileRoute("/artists/")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => ({
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Artist Search — Online Art Marketplace" },
      { name: "description", content: "Search Thai artists directly by name or city and request a commission." },
      { property: "og:title", content: "Artist Search — Online Art Marketplace" },
      { property: "og:description", content: "Search Thai artists directly by name or city and request a commission." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtistSearch,
});

function ArtistSearch() {
  const { t } = useI18n();
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/artists/" });
  const artistsQ = useQuery({ queryKey: ["marketplace-artists"], queryFn: fetchMarketplaceArtists });
  const needle = q.trim().toLowerCase();
  const results = (artistsQ.data ?? [])
    .filter((a) => !needle || `${a.name} ${a.city ?? ""}`.toLowerCase().includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.95] tracking-tight">{t("artists.title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("artists.sub")}</p>
      <label htmlFor="aq" className="sr-only">{t("artists.placeholder")}</label>
      <input id="aq" className="field mt-6 max-w-md" placeholder={t("artists.placeholder")} maxLength={80} value={q}
        onChange={(e) => navigate({ search: { q: e.target.value || undefined }, replace: true })} />
      {artistsQ.isLoading ? (
        <p className="mt-8 text-muted-foreground">…</p>
      ) : results.length === 0 ? (
        <p className="mt-8 text-muted-foreground">{t("artists.none")}</p>
      ) : (
        <ul className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card">
          {results.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <Link to="/artists/$id" params={{ id: a.id }} className="font-display text-xl hover:underline">{a.name}</Link>{a.isDemo && <span className="ml-2 align-middle"><DemoBadge /></span>}
                <p className="text-sm text-muted-foreground">
                  {a.city && `${a.city} · `}{a.artworkCount} {t("artists.works")}
                  {a.startingPrice !== null && ` · ${t("match.from")} ${formatTHB(a.startingPrice)}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={a.commissionOpen ? "tag tag-active" : "tag"}>{a.commissionOpen ? t("artists.open") : t("artists.closed")}</span>
                {a.commissionOpen && <Link to="/commission" search={{ artist: a.id }} className="btn-primary !py-1.5">{t("match.select")}</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
