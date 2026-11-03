import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublishedArtworks, fetchTags, formatTHB, signedUrlMap, type Artwork } from "@/lib/marketplace";
import { matchArtworks } from "@/lib/matching";
import { ArtworkCard, EmptyMarketplace } from "@/components/site";

export const Route = createFileRoute("/match")({
  head: () => ({
    meta: [
      { title: "Match by Tags — Online Art Marketplace" },
      { name: "description", content: "Select tags and a budget; a transparent rule-based score ranks matching artwork." },
      { property: "og:title", content: "Match by Tags — Online Art Marketplace" },
      { property: "og:description", content: "Select tags and a budget; a transparent rule-based score ranks matching artwork." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MatchPage,
});

function MatchPage() {
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });
  const artworksQ = useQuery({ queryKey: ["artworks", "published"], queryFn: fetchPublishedArtworks });
  const artworks = artworksQ.data ?? [];
  const paths = artworks.map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  const [selected, setSelected] = useState<string[]>([]);
  const [budget, setBudget] = useState("");

  const maxBudget = budget.trim() === "" || isNaN(Number(budget)) ? null : Number(budget);
  const matches = useMemo(
    () =>
      matchArtworks(
        artworks.map((a: Artwork) => ({ ...a, tagIds: a.tags.map((t) => t.id) })),
        selected,
        maxBudget,
      ),
    [artworks, selected, maxBudget],
  );

  const toggle = (id: string) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl leading-tight">Match artwork by tags</h1>
        <p className="mt-3 text-muted-foreground">
          Pick the tags you care about and a maximum budget. Each result shows exactly how many of your tags it
          matches — a simple, transparent rule, not an AI recommendation.
        </p>
      </section>

      <div className="rounded-lg border border-border bg-card p-5 space-y-5">
        {(["style", "type", "medium"] as const).map((c) => (
          <div key={c}>
            <p className="label capitalize">{c}</p>
            <div className="flex flex-wrap gap-1.5">
              {byCategory(c).map((t) => (
                <button key={t.id} type="button" onClick={() => toggle(t.id)} className={selected.includes(t.id) ? "tag tag-active" : "tag"} aria-pressed={selected.includes(t.id)}>{t.name}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="max-w-xs">
          <label className="label" htmlFor="budget">Maximum budget (THB)</label>
          <input id="budget" type="number" min={0} className="field" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="No limit" />
        </div>
      </div>

      <section className="mt-10">
        {artworksQ.isLoading ? (
          <p className="text-muted-foreground">Loading artwork…</p>
        ) : artworks.length === 0 ? (
          <EmptyMarketplace signedIn={false} />
        ) : matches.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl">No artwork matches your selection</p>
            <p className="mt-2 text-sm text-muted-foreground">Try fewer tags or a higher budget.</p>
            <button onClick={() => { setSelected([]); setBudget(""); }} className="btn-primary mt-5">Clear selection</button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {matches.length} eligible {matches.length === 1 ? "artwork" : "artworks"}
              {selected.length > 0 && ` — ranked by matching tags, then newest first`}
            </p>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((m) => (
                <div key={m.item.id}>
                  <ArtworkCard a={m.item} imageUrl={urlsQ.data?.[m.item.imagePath]} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {m.totalSelected === 0
                      ? `No tags selected — shown because it fits your budget (${formatTHB(m.item.price)}).`
                      : `Matches ${m.matchedCount} of your ${m.totalSelected} selected tags.`}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        Looking for something custom? <Link to="/commission" className="underline">Send a commission request</Link> to an artist.
      </p>
    </main>
  );
}
