/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useScrollThreshold } from "./use-scroll-threshold";

describe("useScrollThreshold", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("tracks whether scrollY exceeds the threshold", () => {
    let scrollY = 0;
    vi.stubGlobal("scrollY", 0);
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => scrollY,
    });

    const addEventListener = vi.spyOn(window, "addEventListener");
    const removeEventListener = vi.spyOn(window, "removeEventListener");

    const { result, unmount } = renderHook(() => useScrollThreshold(50));
    expect(result.current).toBe(false);

    scrollY = 51;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe(true);

    unmount();
    expect(addEventListener).toHaveBeenCalledWith("scroll", expect.any(Function), {
      passive: true,
    });
    expect(removeEventListener).toHaveBeenCalled();
  });
});
