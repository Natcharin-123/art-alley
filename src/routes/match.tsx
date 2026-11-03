import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ARTISTS, STYLE_TAGS, type StyleTag, formatTHB, tagLabel } from "@/lib/data";
import { matchArtists } from "@/lib/matching";
import { Tag } from "@/components/site";

export const Route = createFileRoute("/match")({
  validateSearch: (s: Record<string, unknown>): { tags?: string[] | undefined; budget?: number | undefined } => ({
    tags: Array.isArray(s["tags"]) ? s["tags"].filter((t): t is string => typeof t === "string") : undefined,
    budget: typeof s["budget"] === "number" && s["budget"] > 0 ? s["budget"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Find a Matching Artist — Online Art Marketplace (Demo)" },
      { name: "description", content: "Rule-based tag matching ranks artists by your chosen styles and budget." },
      { property: "og:title", content: "Find a Matching Artist" },
      { property: "og:description", content: "Transparent tag-based artist matching, no AI." },
    ],
  }),
  component: MatchPage,
});

function MatchPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tags = (search.tags ?? []).filter((t): t is StyleTag => (STYLE_TAGS as readonly string[]).includes(t));
  const [budget, setBudget] = useState(search.budget?.toString() ?? "");
  const results = matchArtists(ARTISTS, tags, search.budget ?? null);

  const toggle = (t: StyleTag) => navigate({ search: (p) => ({ ...p, tags: tags.includes(t) ? tags.filter((x: StyleTag) => x !== t) : [...tags, t] }), replace: true });
  const applyBudget = (v: string) => {
    setBudget(v);
    const n = Number(v);
    navigate({ search: (p) => ({ ...p, budget: v.trim() && n > 0 ? n : undefined }), replace: true });
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-4xl">Find a matching artist</h1>
      <p className="mt-2 text-muted-foreground">Pick the styles you want and your budget. Ranking is a fixed rule: <strong className="text-foreground">10 points per matching tag</strong> + <strong className="text-foreground">5 points</strong> if your budget meets the artist's minimum. No AI is used.</p>

      <div className="mt-8 space-y-5 rounded-lg border border-border bg-card p-5">
        <div>
          <p className="label">Styles</p>
          <div className="flex flex-wrap gap-1.5">
            {STYLE_TAGS.map((t) => <button key={t} type="button" onClick={() => toggle(t)} aria-pressed={tags.includes(t)} className={tags.includes(t) ? "tag tag-active" : "tag"}>{tagLabel(t)}</button>)}
          </div>
        </div>
        <div className="max-w-xs">
          <label className="label" htmlFor="budget">Budget (THB)</label>
          <input id="budget" type="number" min={1} className="field" value={budget} onChange={(e) => applyBudget(e.target.value)} placeholder="e.g. 5000" />
        </div>
      </div>

      <section className="mt-8 space-y-4">
        {tags.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">Select at least one style to see matching artists.</p>
        ) : results.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">No artists share these tags. Try a different style.</p>
        ) : results.map((m, i) => (
          <article key={m.artist.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">#{i + 1} · score {m.score}</p>
              <Link to="/artists/$id" params={{ id: m.artist.id }} className="font-display text-2xl hover:underline">{m.artist.name}</Link>
              <p className="mt-2 text-sm">Matched {m.matchedTags.length} of {tags.length} tags:</p>
              <div className="mt-1 flex flex-wrap gap-1.5">{m.matchedTags.map((t) => <Tag key={t} t={t} active />)}</div>
              <p className="mt-2 text-sm text-muted-foreground">
                {search.budget === undefined ? `No budget entered (artist minimum ${formatTHB(m.artist.commissionMin)}).`
                  : m.withinBudget ? `Within budget: minimum ${formatTHB(m.artist.commissionMin)} (+5).`
                  : `Over budget: minimum ${formatTHB(m.artist.commissionMin)}.`}
              </p>
            </div>
            <Link to="/commission" search={{ artist: m.artist.id }} className="btn-primary self-start sm:self-auto">Request</Link>
          </article>
        ))}
      </section>
    </main>
  );
}
