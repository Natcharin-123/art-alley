import { describe, it, expect } from "vitest";
import { averageRating } from "@/components/reviews";
describe("averageRating", () => {
  it("is null with no reviews (no fake rating)", () => expect(averageRating([])).toBeNull());
  it("rounds to one decimal", () => expect(averageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toBe(4.3));
});
