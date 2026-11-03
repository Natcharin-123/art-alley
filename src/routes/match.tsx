import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImageIcon } from "lucide-react";
import { fetchMarketplaceArtists, fetchTags, formatTHB, signedUrlMap } from "@/lib/marketplace";
import { matchArtists } from "@/lib/matching";
import { parseMatchSearch, posNum, type MatchSearch } from "@/lib/match-search";
import { useI18n } from "@/lib/i18n";
import { DemoBadge, TagPill } from "@/components/site";

export const Route = createFileRoute("/match")({
  validateSearch: parseMatchSearch,
  head: () => ({
    meta: [
      { title: "Find Your Artist — Online Art Marketplace" },
      { name: "description", content: "Choose an art type, styles, tags and budget; artists are ranked by a transparent tag-matching rule." },
      { property: "og:title", content: "Find Your Artist — Online Art Marketplace" },
      { property: "og:description", content: "Choose an art type, styles, tags and budget; artists are ranked by a transparent tag-matching rule." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MatchPage,
});

function MatchPage() {
  const { t, tagName } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/match" });
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });
  const artistsQ = useQuery({ queryKey: ["marketplace-artists"], queryFn: fetchMarketplaceArtists });

  const selected = search.tags ?? [];
  const artType = search.type ?? null;
  const open = (artistsQ.data ?? []).filter((a) => a.commissionOpen);

  const matches = useMemo(
    () => matchArtists(open, { tagIds: selected, artType, budgetMin: search.min ?? null, budgetMax: search.max ?? null }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [artistsQ.data, selected.join(","), artType, search.min, search.max],
  );
  const covers = matches.map((m) => m.artist.coverPath).filter((p): p is string => !!p);
  const urlsQ = useQuery({ queryKey: ["signed-urls", covers], queryFn: () => signedUrlMap(covers), enabled: covers.length > 0 });

  const set = (patch: Partial<MatchSearch>) => navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    set({ tags: next.length ? next : undefined });
  };
  const tags = (tagsQ.data ?? []).filter((x) => x.category !== "medium");
  const byName = new Map((tagsQ.data ?? []).map((x) => [x.id, tagName(x)]));
  const badRange = search.min !== undefined && search.max !== undefined && search.min > search.max;

  return (
    <main className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
      <section className="mb-8 max-w-2xl">
        <p className="eyebrow">{t("home.findEyebrow")}</p>
        <h1 className="mt-4 font-display text-[clamp(3rem,6vw,5.5rem)] leading-[0.95] tracking-tight">{t("match.title")}</h1>
        <p className="mt-3 text-muted-foreground">{t("match.sub")}</p>
        <p className="mt-2 text-sm">
          {t("match.knowArtist")} <Link to="/artists" className="underline text-primary">{t("nav.artists")}</Link>
        </p>
      </section>

      <div className="rounded-2xl bg-secondary/60 p-6 md:p-8 space-y-6">
        <div>
          <p className="label">{t("match.type")}</p>
          <div className="flex flex-wrap gap-1.5" role="group">
            {([undefined, "traditional", "digital"] as const).map((v) => (
              <button key={v ?? "any"} type="button" aria-pressed={search.type === v} onClick={() => set({ type: v })}
                className={search.type === v ? "tag tag-active" : "tag"}>
                {v ? t(`match.${v}`) : t("match.any")}
              </button>
            ))}
          </div>
        </div>
        {(["style", "type"] as const).map((c) => (
          <div key={c}>
            <p className="label">{c === "style" ? t("match.styles") : t("match.tags")}</p>
            <div className="flex flex-wrap gap-1.5">
              {tags.filter((x) => x.category === c).map((x) => (
                <button key={x.id} type="button" onClick={() => toggle(x.id)} className={selected.includes(x.id) ? "tag tag-active" : "tag"} aria-pressed={selected.includes(x.id)}>{tagName(x)}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <p className="label">{t("match.budget")}</p>
            <div className="flex gap-2">
              <input className="field !w-32" type="number" min={0} placeholder={t("match.min")} aria-label={t("match.min")}
                value={search.min ?? ""} onChange={(e) => set({ min: posNum(e.target.value) })} />
              <input className="field !w-32" type="number" min={0} placeholder={t("match.max")} aria-label={t("match.max")}
                value={search.max ?? ""} onChange={(e) => set({ max: posNum(e.target.value) })} />
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={() => navigate({ search: {}, replace: true })}>{t("match.clear")}</button>
        </div>
        {badRange && <p className="text-xs text-destructive">Min &gt; Max</p>}
      </div>

      <section className="mt-10">
        {artistsQ.isLoading ? (
          <p className="text-muted-foreground">…</p>
        ) : open.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{t("match.noArtists")}</p>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl">{t("match.none")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("match.noneHint")}</p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{matches.length} {t("match.results")}</p>
            <ul className="space-y-4">
              {matches.map((m) => {
                const a = m.artist;
                const cover = a.coverPath ? urlsQ.data?.[a.coverPath] : undefined;
                return (
                  <li key={a.id} className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[160px_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-5">
                    <div className="aspect-square overflow-hidden rounded-xl bg-secondary">
                      {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><ImageIcon className="h-8 w-8" aria-hidden /></div>}
                    </div>
                    <div>
                      <h2 className="flex flex-wrap items-center gap-2 font-display text-2xl sm:text-3xl">{a.name}{a.isDemo && <DemoBadge />}</h2>
                      <p className="text-sm text-muted-foreground">
                        {a.startingPrice !== null ? `${t("match.from")} ${formatTHB(a.startingPrice)}` : t("match.priceUnknown")}
                        {a.artTypes.length > 0 && ` · ${a.artTypes.map((x) => t(`match.${x}`)).join(" / ")}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.tags.filter((x) => x.category !== "medium").map((x) => <TagPill key={x.id} name={tagName(x)} active={m.matchedTagIds.includes(x.id)} />)}
                      </div>
                      <ul className="mt-2 text-xs text-muted-foreground space-y-0.5">
                        {m.totalSelected > 0 && <li>✓ {m.matchedCount} / {m.totalSelected} {t("match.tagsWord")}: {m.matchedTagIds.map((id) => byName.get(id)).join(", ")}</li>}
                        {artType && <li>✓ {t(`match.${artType}`)}</li>}
                        {search.max !== undefined && a.startingPrice !== null && <li>✓ {formatTHB(a.startingPrice)} ≤ {formatTHB(search.max)}</li>}
                      </ul>
                    </div>
                    <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
                      <Link to="/artists/$id" params={{ id: a.id }} search={search} className="btn-ghost text-center">{t("match.viewProfile")}</Link>
                      <Link to="/commission" search={{ artist: a.id, tags: search.tags, type: search.type, budget: search.max ?? search.min }} className="btn-primary text-center">{t("match.select")}</Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
