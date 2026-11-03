import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublishedArtworks, fetchTags, signedUrlMap } from "@/lib/marketplace";
import { filterArtworks } from "@/lib/matching";
import { ArtworkCard, EmptyMarketplace } from "@/components/site";
import { useSession } from "@/lib/auth";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore Artworks — Online Art Marketplace" },
      { name: "description", content: "Browse real artwork uploaded by Thai artists. Filter by style, medium, type and budget." },
      { property: "og:title", content: "Explore Artworks — Online Art Marketplace" },
      { property: "og:description", content: "Browse real artwork uploaded by Thai artists. Filter by style, medium, type and budget." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const num = (s: string) => (s.trim() === "" || isNaN(Number(s)) ? null : Number(s));

type Sort = "newest" | "price-asc" | "price-desc";

function Index() {
  const { user } = useSession();
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });
  const artworksQ = useQuery({ queryKey: ["artworks", "published"], queryFn: fetchPublishedArtworks });
  const paths = (artworksQ.data ?? []).map((a) => a.imagePath);
  const urlsQ = useQuery({
    queryKey: ["signed-urls", paths],
    queryFn: () => signedUrlMap(paths),
    enabled: paths.length > 0,
  });

  const [query, setQuery] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [medium, setMedium] = useState("");
  const [type, setType] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<Sort>("newest");

  const artworks = artworksQ.data ?? [];
  const tags = tagsQ.data ?? [];
  const styleTags = tags.filter((t) => t.category === "style");
  const mediumTags = tags.filter((t) => t.category === "medium");
  const typeTags = tags.filter((t) => t.category === "type");

  const results = useMemo(() => {
    const filtered = filterArtworks(artworks, { query, tagIds, medium, type, min: num(min), max: num(max) });
    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [artworks, query, tagIds, medium, type, min, max, sort]);

  const toggle = (id: string) => setTagIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const reset = () => { setQuery(""); setTagIds([]); setMedium(""); setType(""); setMin(""); setMax(""); setSort("newest"); };
  const badRange = num(min) !== null && num(max) !== null && num(min)! > num(max)!;

  return (
    <main className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
      <section className="mb-10 max-w-2xl">
        <h1 className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.95] tracking-tight">Discover art by Thai artists</h1>
        <p className="mt-3 text-muted-foreground">
          Every listing is real work uploaded by its artist. Search, or filter by style, medium, type and budget.
        </p>
      </section>

      {artworksQ.isLoading ? (
        <p className="text-muted-foreground">Loading artwork…</p>
      ) : artworksQ.isError ? (
        <p className="text-destructive">Could not load artwork. Please try again later.</p>
      ) : artworks.length === 0 ? (
        <EmptyMarketplace signedIn={!!user} />
      ) : (
        <div className="grid gap-8 md:grid-cols-[260px_1fr]">
          <aside className="space-y-6">
            <div>
              <label className="label" htmlFor="q">Search</label>
              <input id="q" className="field" placeholder="Title or artist" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} />
            </div>
            <div>
              <p className="label">Style tags</p>
              <div className="flex flex-wrap gap-1.5">
                {styleTags.map((t) => (
                  <button key={t.id} type="button" onClick={() => toggle(t.id)} className={tagIds.includes(t.id) ? "tag tag-active" : "tag"} aria-pressed={tagIds.includes(t.id)}>{t.name}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="medium">Medium</label>
              <select id="medium" className="field" value={medium} onChange={(e) => setMedium(e.target.value)}>
                <option value="">All media</option>
                {mediumTags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="type">Artwork type</label>
              <select id="type" className="field" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All types</option>
                {typeTags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <p className="label">Budget (THB)</p>
              <div className="flex gap-2">
                <input className="field" type="number" min={0} placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum budget" />
                <input className="field" type="number" min={0} placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum budget" />
              </div>
              {badRange && <p className="mt-1 text-xs text-destructive">Minimum is higher than maximum.</p>}
            </div>
            <button type="button" onClick={reset} className="btn-ghost w-full">Reset filters</button>
          </aside>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{results.length} of {artworks.length} artworks</p>
              <select className="field !w-auto" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort results">
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>
            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <p className="font-display text-xl">No artworks match these filters</p>
                <p className="mt-2 text-sm text-muted-foreground">Try removing a tag or widening the budget.</p>
                <button onClick={reset} className="btn-primary mt-5">Reset filters</button>
              </div>
            ) : (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((a) => <ArtworkCard key={a.id} a={a} imageUrl={urlsQ.data?.[a.imagePath]} />)}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
