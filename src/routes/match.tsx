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
  const { t, tagName, tx } = useI18n();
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
  const reset = () => navigate({ search: {}, replace: true });

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
      <section className="mb-8 max-w-2xl">
        <p className="eyebrow">{t("home.findEyebrow")}</p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[1.02] tracking-tight">{t("match.title")}</h1>
        <p className="mt-3 text-muted-foreground">{t("match.sub")}</p>
        <p className="mt-2 text-sm">
          {t("match.knowArtist")} <Link to="/artists" className="underline text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{t("nav.artists")}</Link>
        </p>
      </section>

      <div className="space-y-6 rounded-2xl bg-secondary/60 p-5 sm:p-6 md:p-8">
        <div>
          <p className="label" id="match-art-type">{t("match.type")}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="match-art-type">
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
            <p className="label" id={`match-${c}-label`}>{c === "style" ? t("match.styles") : t("match.tags")}</p>
            {tagsQ.isError ? (
              <p className="text-sm text-destructive" role="alert">
                {tx("Could not load tags.", "โหลดแท็กไม่สำเร็จ")}{" "}
                <button type="button" className="underline" onClick={() => void tagsQ.refetch()}>{tx("Try again", "ลองอีกครั้ง")}</button>
              </p>
            ) : tagsQ.isPending ? (
              <p className="text-sm text-muted-foreground" role="status">{tx("Loading tags…", "กำลังโหลดแท็ก…")}</p>
            ) : (
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`match-${c}-label`}>
                {tags.filter((x) => x.category === c).map((x) => (
                  <button key={x.id} type="button" onClick={() => toggle(x.id)} className={selected.includes(x.id) ? "tag tag-active" : "tag"} aria-pressed={selected.includes(x.id)}>{tagName(x)}</button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0">
            <p className="label">{t("match.budget")}</p>
            <div className="flex flex-wrap gap-2">
              <input className="field !w-32 max-w-full" type="number" min={0} placeholder={t("match.min")} aria-label={t("match.min")}
                aria-invalid={badRange} value={search.min ?? ""} onChange={(e) => set({ min: posNum(e.target.value) })} />
              <input className="field !w-32 max-w-full" type="number" min={0} placeholder={t("match.max")} aria-label={t("match.max")}
                aria-invalid={badRange} value={search.max ?? ""} onChange={(e) => set({ max: posNum(e.target.value) })} />
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={reset}>{t("match.clear")}</button>
        </div>
        {badRange && <p className="text-sm text-destructive" role="alert">{tx("Minimum budget cannot exceed maximum budget.", "งบประมาณขั้นต่ำต้องไม่มากกว่างบประมาณสูงสุด")}</p>}
      </div>

      <section className="mt-10" aria-label={t("match.results")}>
        {artistsQ.isPending ? (
          <div className="space-y-4" role="status" aria-label={tx("Loading artists", "กำลังโหลดศิลปิน")}>
            <p className="text-sm text-muted-foreground">{tx("Finding artists…", "กำลังค้นหาศิลปิน…")}</p>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex animate-pulse gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5" aria-hidden="true">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-secondary sm:h-36 sm:w-36" />
                <div className="flex flex-1 flex-col gap-3 py-2">
                  <div className="h-5 w-1/2 rounded bg-secondary" />
                  <div className="h-4 w-2/3 rounded bg-secondary" />
                  <div className="h-4 w-1/3 rounded bg-secondary" />
                </div>
              </div>
            ))}
          </div>
        ) : artistsQ.isError ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:p-10" role="alert">
            <p className="text-destructive">{tx("Could not load artists. Please try again.", "โหลดข้อมูลศิลปินไม่สำเร็จ กรุณาลองอีกครั้ง")}</p>
            <button type="button" className="btn-primary mt-5" onClick={() => void artistsQ.refetch()}>{tx("Try again", "ลองอีกครั้ง")}</button>
          </div>
        ) : badRange ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:p-10">
            <p className="font-display text-xl">{tx("Please correct your budget range", "กรุณาแก้ไขช่วงงบประมาณ")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{tx("Minimum budget cannot exceed maximum budget.", "งบประมาณขั้นต่ำต้องไม่มากกว่างบประมาณสูงสุด")}</p>
          </div>
        ) : open.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{t("match.noArtists")}</p>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:p-10">
            <p className="font-display text-xl">{t("match.none")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("match.noneHint")}</p>
            <button type="button" className="btn-ghost mt-5" onClick={reset}>{t("match.clear")}</button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{matches.length} {t("match.results")}</p>
            <ul className="space-y-4">
              {matches.map((m) => {
                const a = m.artist;
                const cover = a.coverPath ? urlsQ.data?.[a.coverPath] : undefined;
                return (
                  <li key={a.id} className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[160px_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-5">
                    <div className="aspect-square overflow-hidden rounded-xl bg-secondary">
                      {cover ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><ImageIcon className="h-8 w-8" aria-hidden /></div>}
                    </div>
                    <div className="min-w-0">
                      <h2 className="flex flex-wrap items-center gap-2 break-words font-display text-2xl sm:text-3xl">{a.name}{a.isDemo && <DemoBadge />}</h2>
                      <p className="text-sm text-muted-foreground">
                        {a.startingPrice !== null ? `${t("match.from")} ${formatTHB(a.startingPrice)}` : t("match.priceUnknown")}
                        {a.artTypes.length > 0 && ` · ${a.artTypes.map((x) => t(`match.${x}`)).join(" / ")}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.tags.filter((x) => x.category !== "medium").map((x) => <TagPill key={x.id} name={tagName(x)} active={m.matchedTagIds.includes(x.id)} />)}
                      </div>
                      <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                        {m.totalSelected > 0 && (
                          <li>
                            {m.matchedCount > 0 ? "✓ " : ""}{m.matchedCount} / {m.totalSelected} {t("match.tagsWord")}
                            {m.matchedTagIds.length > 0 && `: ${m.matchedTagIds.map((id) => byName.get(id) ?? id).join(", ")}`}
                          </li>
                        )}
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
