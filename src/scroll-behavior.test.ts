import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { getScrollBehavior } from "./scroll-behavior";

describe("getScrollBehavior", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
    vi.restoreAllMocks();
  });

  it("returns 'smooth' when matchMedia is unavailable", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(getScrollBehavior()).toBe("smooth");
  });

  it("returns 'smooth' when prefers-reduced-motion is not reduced", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    expect(getScrollBehavior()).toBe("smooth");
  });

  it("returns 'auto' when prefers-reduced-motion: reduce is active", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    });

    expect(getScrollBehavior()).toBe("auto");
  });
});
