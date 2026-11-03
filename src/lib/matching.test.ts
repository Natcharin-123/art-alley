import { describe, it, expect } from "vitest";
import { ARTISTS, ARTWORKS, getArtist } from "./data";
import { filterArtworks, matchArtists } from "./matching";

const name = (id: string) => getArtist(id)?.name ?? "";
const base = { query: "", tags: [], type: "" as const, min: null, max: null };

describe("filterArtworks", () => {
  it("max budget excludes pricier works", () => {
    const r = filterArtworks(ARTWORKS, { ...base, max: 4000 }, name);
    expect(r.every((a) => a.price <= 4000)).toBe(true);
    expect(r.map((a) => a.id)).toEqual(["market-cat", "grandmother"]);
  });
  it("requires all selected tags", () => {
    const r = filterArtworks(ARTWORKS, { ...base, tags: ["traditional-thai", "ceramic"] }, name);
    expect(r.map((a) => a.id)).toEqual(["celadon-vase"]);
  });
});

describe("matchArtists", () => {
  it("ranks by matched tags then budget fit, excludes zero matches", () => {
    const r = matchArtists(ARTISTS, ["traditional-thai", "gold-leaf"], 5000);
    expect(r.map((m) => [m.artist.id, m.score])).toEqual([
      ["somchai", 20],
      ["mali", 15],
    ]);
  });
});
