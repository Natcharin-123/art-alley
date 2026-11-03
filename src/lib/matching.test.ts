import { describe, expect, it } from "vitest";
import { filterArtworks, matchArtworks, type FilterableArtwork, type MatchableArtwork } from "./matching";

type TestArtwork = FilterableArtwork & MatchableArtwork;

const mk = (
  id: string,
  price: number,
  createdAt: string,
  tagIds: string[],
  title = id,
  artistName = "Artist",
): TestArtwork => ({
  id,
  price,
  createdAt,
  tagIds,
  title,
  artistName,
  tags: tagIds.map((t) => ({ id: t, category: t.startsWith("m-") ? "medium" : "style" })),
});

describe("matchArtworks (rule-based)", () => {
  const items = [
    mk("a", 1000, "2026-01-01", ["s1", "s2"]),
    mk("b", 2000, "2026-02-01", ["s1"]),
    mk("c", 3000, "2026-03-01", ["s1", "s2", "s3"]),
  ];

  it("ranks by number of matching tags, newest first on ties", () => {
    const r = matchArtworks(items, ["s1", "s2"], null);
    expect(r.map((m) => m.item.id)).toEqual(["c", "a", "b"]);
    expect(r[0]!.matchedCount).toBe(2);
    expect(r[0]!.totalSelected).toBe(2);
  });

  it("excludes artworks above the maximum budget", () => {
    const r = matchArtworks(items, ["s1"], 1500);
    expect(r.map((m) => m.item.id)).toEqual(["a"]);
  });

  it("excludes artworks with zero matching tags", () => {
    const r = matchArtworks(items, ["s3"], null);
    expect(r.map((m) => m.item.id)).toEqual(["c"]);
  });

  it("returns everything eligible when no tags are selected", () => {
    const r = matchArtworks(items, [], 2500);
    expect(r.map((m) => m.item.id)).toEqual(["b", "a"]); // newest first
  });
});

describe("filterArtworks (discovery)", () => {
  const items = [
    mk("a", 1000, "2026-01-01", ["s1", "m-digital"], "Sunset", "Nalin"),
    mk("b", 5000, "2026-02-01", ["s1", "s2"], "Portrait", "Anan"),
  ];

  it("requires ALL selected tags", () => {
    expect(filterArtworks(items, { query: "", tagIds: ["s1", "s2"], medium: "", type: "", min: null, max: null }).map((a) => a.id)).toEqual(["b"]);
  });

  it("searches title and artist name", () => {
    expect(filterArtworks(items, { query: "nalin", tagIds: [], medium: "", type: "", min: null, max: null }).map((a) => a.id)).toEqual(["a"]);
  });

  it("applies the budget range", () => {
    expect(filterArtworks(items, { query: "", tagIds: [], medium: "", type: "", min: 2000, max: 6000 }).map((a) => a.id)).toEqual(["b"]);
  });

  it("filters by medium tag category", () => {
    expect(filterArtworks(items, { query: "", tagIds: [], medium: "m-digital", type: "", min: null, max: null }).map((a) => a.id)).toEqual(["a"]);
  });
});
