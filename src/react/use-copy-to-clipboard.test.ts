/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useCopyToClipboard } from "./use-copy-to-clipboard";

describe("useCopyToClipboard", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sets copied state on success and resets after duration", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const { result } = renderHook(() => useCopyToClipboard({ durationMs: 1000 }));

    let ok = false;
    await act(async () => {
      ok = await result.current.copy("secret", "a");
    });
    expect(ok).toBe(true);
    expect(result.current.copied).toBe(true);
    expect(result.current.copiedKey).toBe("a");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.copied).toBe(false);
    expect(result.current.copiedKey).toBeNull();
  });

  it("keeps the latest copied state for its full duration", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const { result } = renderHook(() => useCopyToClipboard({ durationMs: 1000 }));

    await act(async () => {
      await result.current.copy("first", "a");
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    await act(async () => {
      await result.current.copy("second", "b");
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.copied).toBe(true);
    expect(result.current.copiedKey).toBe("b");

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.copied).toBe(false);
    expect(result.current.copiedKey).toBeNull();
  });

  it("clears a pending reset timer on unmount", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const { result, unmount } = renderHook(() => useCopyToClipboard({ durationMs: 1000 }));

    await act(async () => {
      await result.current.copy("secret");
    });
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
    expect(() => vi.runAllTimers()).not.toThrow();
  });

  it("clears copied key when the latest copy omits one", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const { result } = renderHook(() => useCopyToClipboard({ durationMs: 1000 }));

    await act(async () => {
      await result.current.copy("first", "a");
      await result.current.copy("second");
    });

    expect(result.current.copied).toBe(true);
    expect(result.current.copiedKey).toBeNull();
  });

  it("does not set copied when clipboard fails", async () => {
    vi.stubGlobal("navigator", {});
    const { result } = renderHook(() => useCopyToClipboard());

    let ok = true;
    await act(async () => {
      ok = await result.current.copy("secret");
    });
    expect(ok).toBe(false);
    expect(result.current.copied).toBe(false);
  });
});
