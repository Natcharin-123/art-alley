import type { ArtType } from "./matching";

export interface MatchSearch {
  tags?: string[] | undefined;
  type?: ArtType | undefined;
  min?: number | undefined;
  max?: number | undefined;
}

export const posNum = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseMatchSearch(s: Record<string, unknown>): MatchSearch {
  const raw = s["tags"];
  const tags = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : typeof raw === "string" ? [raw] : undefined;
  return {
    tags: tags && tags.length ? tags : undefined,
    type: s["type"] === "traditional" || s["type"] === "digital" ? s["type"] : undefined,
    min: posNum(s["min"]),
    max: posNum(s["max"]),
  };
}

