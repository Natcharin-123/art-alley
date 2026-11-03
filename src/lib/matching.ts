// Deterministic, rule-based tag matching. No AI / ML involved.

export interface MatchableArtwork {
  id: string;
  price: number;
  createdAt: string;
  tagIds: string[];
}

export interface ArtworkMatch<T extends MatchableArtwork> {
  item: T;
  matchedTagIds: string[];
  matchedCount: number;
  totalSelected: number;
}

/**
 * Rule-based matching:
 * 1. Drop artworks above the maximum budget (when one is set).
 * 2. Score = number of selected tags the artwork carries.
 * 3. With no tags selected, everything eligible is returned unranked.
 * 4. Order: more matching tags first, then most recently published.
 */
export function matchArtworks<T extends MatchableArtwork>(
  items: T[],
  selectedTagIds: string[],
  maxBudget: number | null,
): ArtworkMatch<T>[] {
  return items
    .filter((a) => maxBudget === null || a.price <= maxBudget)
    .map((a) => {
      const matchedTagIds = a.tagIds.filter((t) => selectedTagIds.includes(t));
      return { item: a, matchedTagIds, matchedCount: matchedTagIds.length, totalSelected: selectedTagIds.length };
    })
    .filter((m) => selectedTagIds.length === 0 || m.matchedCount > 0)
    .sort(
      (a, b) =>
        b.matchedCount - a.matchedCount || b.item.createdAt.localeCompare(a.item.createdAt),
    );
}

export interface ArtworkFilter {
  query: string;
  tagIds: string[];
  medium: string;
  type: string;
  min: number | null;
  max: number | null;
}

export interface FilterableArtwork {
  title: string;
  artistName: string;
  price: number;
  tags: { id: string; category: string }[];
}

/** Gallery filter: artwork must carry ALL selected tags, match medium/type and price range. */
export function filterArtworks<T extends FilterableArtwork>(artworks: T[], f: ArtworkFilter): T[] {
  const q = f.query.trim().toLowerCase();
  return artworks.filter((a) => {
    if (q) {
      const hay = `${a.title} ${a.artistName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.tagIds.some((t) => !a.tags.some((tag) => tag.id === t))) return false;
    if (f.medium && !a.tags.some((t) => t.category === "medium" && t.id === f.medium)) return false;
    if (f.type && !a.tags.some((t) => t.category === "type" && t.id === f.type)) return false;
    if (f.min !== null && a.price < f.min) return false;
    if (f.max !== null && a.price > f.max) return false;
    return true;
  });
}
