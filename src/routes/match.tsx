import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImageIcon } from "lucide-react";
import { fetchMarketplaceArtists, fetchTags, formatTHB, signedUrlMap } from "@/lib/marketplace";
import { matchArtists, type ArtType } from "@/lib/matching";
import { useI18n } from "@/lib/i18n";
import { TagPill } from "@/components/site";

export interface MatchSearch {
  tags?: string[] | undefined;
  type?: ArtType | undefined;
  min?: number | undefined;
  max?: number | undefined;
}

const posNum = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseMatchSearch(s: Record<string, unknown>): MatchSearch {
  const raw = s["tags"];
  const tags = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : typeof raw === "string" ? [raw] : undefined;
  return {
    tags: tags && tags.length ? tags : undefined,
    type: s["type"] === "traditional" || s["type"] === "digital" ? s["type"] : undefined,
    min: posNum(s["min"]),
    max: posNum(s["max"]),
  };
}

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
  const { t } = useI18n();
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
  const byName = new Map((tagsQ.data ?? []).map((x) => [x.id, x.name]));
  const badRange = search.min !== undefined && search.max !== undefined && search.min > search.max;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl leading-tight">{t("match.title")}</h1>
        <p className="mt-3 text-muted-foreground">{t("match.sub")}</p>
        <p className="mt-2 text-sm">
          {t("match.knowArtist")} <Link to="/artists" className="underline text-primary">{t("nav.artists")}</Link>
        </p>
      </section>

      <div className="rounded-lg border border-border bg-card p-5 space-y-5">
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
                <button key={x.id} type="button" onClick={() => toggle(x.id)} className={selected.includes(x.id) ? "tag tag-active" : "tag"} aria-pressed={selected.includes(x.id)}>{x.name}</button>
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
          <p className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">{t("match.noArtists")}</p>
        ) : matches.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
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
                  <li key={a.id} className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center">
                    <div className="aspect-square overflow-hidden rounded-md bg-muted">
                      {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><ImageIcon className="h-8 w-8" aria-hidden /></div>}
                    </div>
                    <div>
                      <h2 className="font-display text-xl">{a.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {a.startingPrice !== null ? `${t("match.from")} ${formatTHB(a.startingPrice)}` : t("match.priceUnknown")}
                        {a.artTypes.length > 0 && ` · ${a.artTypes.map((x) => t(`match.${x}`)).join(" / ")}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.tags.filter((x) => x.category !== "medium").map((x) => <TagPill key={x.id} name={x.name} active={m.matchedTagIds.includes(x.id)} />)}
                      </div>
                      <ul className="mt-2 text-xs text-muted-foreground space-y-0.5">
                        {m.totalSelected > 0 && <li>✓ {m.matchedCount} / {m.totalSelected} tags: {m.matchedTagIds.map((id) => byName.get(id)).join(", ")}</li>}
                        {artType && <li>✓ {t(`match.${artType}`)}</li>}
                        {search.max !== undefined && a.startingPrice !== null && <li>✓ {formatTHB(a.startingPrice)} ≤ {formatTHB(search.max)}</li>}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2">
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
