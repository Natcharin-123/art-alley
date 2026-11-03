import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ARTWORKS, ARTWORK_TYPES, STYLE_TAGS, type ArtworkType, type StyleTag, getArtist, tagLabel } from "@/lib/data";
import { filterArtworks } from "@/lib/matching";
import { ArtworkCard } from "@/components/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Discover Thai Artwork — Online Art Marketplace (Demo)" },
      { name: "description", content: "Browse and filter artwork by Thai artists by style, type and budget." },
      { property: "og:title", content: "Discover Thai Artwork — Online Art Marketplace" },
      { property: "og:description", content: "Browse and filter artwork by Thai artists by style, type and budget." },
    ],
  }),
  component: Index,
});

const num = (s: string) => (s.trim() === "" || isNaN(Number(s)) ? null : Number(s));

function Index() {
  const [query, setQuery] = useState("");
  const [tags, setTags] = useState<StyleTag[]>([]);
  const [type, setType] = useState<ArtworkType | "">("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const results = useMemo(
    () => filterArtworks(ARTWORKS, { query, tags, type, min: num(min), max: num(max) }, (id) => getArtist(id)?.name ?? ""),
    [query, tags, type, min, max],
  );
  const toggle = (t: StyleTag) => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const reset = () => { setQuery(""); setTags([]); setType(""); setMin(""); setMax(""); };
  const badRange = num(min) !== null && num(max) !== null && num(min)! > num(max)!;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl leading-tight">Discover art by Thai artists</h1>
        <p className="mt-3 text-muted-foreground">Search the gallery, or filter by style, type and budget. Every filter uses simple, transparent tag rules.</p>
      </section>

      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <div>
            <label className="label" htmlFor="q">Search</label>
            <input id="q" className="field" placeholder="Title, artist or tag" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} />
          </div>
          <div>
            <p className="label">Style tags</p>
            <div className="flex flex-wrap gap-1.5">
              {STYLE_TAGS.map((t) => (
                <button key={t} type="button" onClick={() => toggle(t)} className={tags.includes(t) ? "tag tag-active" : "tag"} aria-pressed={tags.includes(t)}>{tagLabel(t)}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="type">Artwork type</label>
            <select id="type" className="field" value={type} onChange={(e) => setType(e.target.value as ArtworkType | "")}>
              <option value="">All types</option>
              {ARTWORK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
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
          <button type="button" onClick={reset} className="btn-ghost w-full">Clear filters</button>
        </aside>

        <section>
          <p className="mb-4 text-sm text-muted-foreground">{results.length} of {ARTWORKS.length} artworks</p>
          {results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <p className="font-display text-xl">No artworks match these filters</p>
              <p className="mt-2 text-sm text-muted-foreground">Try removing a tag or widening the budget.</p>
              <button onClick={reset} className="btn-primary mt-5">Clear filters</button>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((a) => <ArtworkCard key={a.id} a={a} />)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
