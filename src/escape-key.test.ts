import { describe, expect, it } from "vite-plus/test";
import { isEscapeKey } from "./escape-key";

describe("isEscapeKey", () => {
  it("returns true for Escape", () => {
    expect(isEscapeKey({ key: "Escape" })).toBe(true);
  });

  it("returns false for other keys", () => {
    expect(isEscapeKey({ key: "Enter" })).toBe(false);
  });
});
