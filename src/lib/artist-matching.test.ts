import { describe, expect, it } from "vitest";
import { matchArtists, type MatchableArtist } from "./matching";

const A: MatchableArtist = { id: "a", name: "Artist A", tagIds: ["anime", "portrait"], artTypes: ["digital"], startingPrice: 800 };
const B: MatchableArtist = { id: "b", name: "Artist B", tagIds: ["anime"], artTypes: ["digital"], startingPrice: 600 };
const C: MatchableArtist = { id: "c", name: "Artist C", tagIds: ["anime", "portrait"], artTypes: ["traditional"], startingPrice: 700 };
const D: MatchableArtist = { id: "d", name: "Artist D", tagIds: ["anime", "portrait"], artTypes: ["digital"], startingPrice: 2000 };
const all = [D, C, B, A];
const brief = { tagIds: ["anime", "portrait"], artType: "digital" as const, budgetMin: 500, budgetMax: 1500 };

describe("matchArtists", () => {
  it("brief example: Artist A matches 2 of 2 tags, ranked first", () => {
    const r = matchArtists(all, brief);
    expect(r[0]!.artist.id).toBe("a");
    expect(r[0]!.matchedCount).toBe(2);
    expect(r[0]!.totalSelected).toBe(2);
  });
  it("excludes artists of the other art type", () => {
    expect(matchArtists(all, brief).map((m) => m.artist.id)).not.toContain("c");
  });
  it("excludes artists whose starting price is above the max budget", () => {
    expect(matchArtists(all, brief).map((m) => m.artist.id)).not.toContain("d");
  });
  it("excludes artists with unknown price when a max budget is set", () => {
    const e = { ...A, id: "e", startingPrice: null };
    expect(matchArtists([e], brief)).toHaveLength(0);
  });
  it("ties break by artist name", () => {
    const z = { ...A, id: "z", name: "Zed" };
    const a2 = { ...A, id: "y", name: "Anya" };
    expect(matchArtists([z, a2], { ...brief }).map((m) => m.artist.name)).toEqual(["Anya", "Zed"]);
  });
  it("ranks more matching tags above fewer", () => {
    expect(matchArtists(all, brief).map((m) => m.artist.id)).toEqual(["a", "b"]);
  });
});
