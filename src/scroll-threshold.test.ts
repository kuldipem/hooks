import { describe, expect, it } from "vite-plus/test";
import { isScrollExceeded } from "./scroll-threshold";

describe("isScrollExceeded", () => {
  it("returns true when scrollY is greater than threshold", () => {
    expect(isScrollExceeded(101, 100)).toBe(true);
  });

  it("returns false when scrollY equals threshold", () => {
    expect(isScrollExceeded(100, 100)).toBe(false);
  });

  it("returns false for non-finite threshold", () => {
    expect(isScrollExceeded(100, Number.NaN)).toBe(false);
    expect(isScrollExceeded(100, Number.POSITIVE_INFINITY)).toBe(false);
  });
});
