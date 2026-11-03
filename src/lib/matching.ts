// Deterministic, rule-based tag matching. No AI / ML involved.
import type { Artist, Artwork, ArtworkType, StyleTag } from "./data";

export interface ArtworkFilter {
  query: string;
  tags: StyleTag[];
  type: ArtworkType | "";
  min: number | null;
  max: number | null;
}

/** Gallery filter: artwork must contain ALL selected tags, match type and price range. */
export function filterArtworks(
  artworks: Artwork[],
  f: ArtworkFilter,
  artistName: (id: string) => string,
): Artwork[] {
  const q = f.query.trim().toLowerCase();
  return artworks.filter((a) => {
    if (q) {
      const hay = `${a.title} ${artistName(a.artistId)} ${a.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.tags.some((t) => !a.tags.includes(t))) return false;
    if (f.type && a.type !== f.type) return false;
    if (f.min !== null && a.price < f.min) return false;
    if (f.max !== null && a.price > f.max) return false;
    return true;
  });
}

export interface ArtistMatch {
  artist: Artist;
  matchedTags: StyleTag[];
  withinBudget: boolean;
  score: number;
}

/**
 * Score = 10 points per matching tag + 5 points if budget >= artist's minimum commission.
 * Artists with zero matching tags are excluded. Ties: more tags, then name A–Z.
 */
export function matchArtists(artists: Artist[], tags: StyleTag[], budget: number | null): ArtistMatch[] {
  return artists
    .map((artist) => {
      const matchedTags = artist.styleTags.filter((t) => tags.includes(t));
      const withinBudget = budget !== null && budget >= artist.commissionMin;
      return { artist, matchedTags, withinBudget, score: matchedTags.length * 10 + (withinBudget ? 5 : 0) };
    })
    .filter((m) => m.matchedTags.length > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.matchedTags.length - a.matchedTags.length ||
        a.artist.name.localeCompare(b.artist.name),
    );
}
