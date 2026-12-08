/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { PERSISTED_VERSION_PREFIX } from "../persisted-version";
import { usePersistedVersion } from "./use-persisted-version";

function mockLocalStorage(store: Record<string, string> = {}) {
  return {
    getItem: vi.fn((key: string) => (key in store ? store[key] : null)),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
  };
}

describe("usePersistedVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is first-time when nothing stored", () => {
    vi.stubGlobal("window", { localStorage: mockLocalStorage() });
    const { result } = renderHook(() =>
      usePersistedVersion({ id: "cookies", currentVersion: "1.0" }),
    );
    expect(result.current.isVisible).toBe(true);
    expect(result.current.isFirstTime).toBe(true);
    expect(result.current.isVersionUpdate).toBe(false);
    expect(result.current.previousVersion).toBeNull();
  });

  it("detects version update and acknowledge persists + hides", () => {
    const store = { [`${PERSISTED_VERSION_PREFIX}cookies`]: "1.0" };
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    const { result } = renderHook(() =>
      usePersistedVersion({ id: "cookies", currentVersion: "2.0" }),
    );
    expect(result.current.isVersionUpdate).toBe(true);
    expect(result.current.previousVersion).toBe("1.0");

    act(() => {
      result.current.acknowledge();
    });
    expect(result.current.isVisible).toBe(false);
    expect(store[`${PERSISTED_VERSION_PREFIX}cookies`]).toBe("2.0");
  });

  it("hides when already on current version", () => {
    const store = { [`${PERSISTED_VERSION_PREFIX}cookies`]: "2.0" };
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    const { result } = renderHook(() =>
      usePersistedVersion({ id: "cookies", currentVersion: "2.0" }),
    );
    expect(result.current.isVisible).toBe(false);
  });

  it("re-reads when another tab updates the persisted version key", () => {
    const store: Record<string, string> = {};
    const localStorage = mockLocalStorage(store) as unknown as Storage;
    const storageListeners: Array<(event: Event) => void> = [];
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: localStorage,
    });
    vi.spyOn(window, "addEventListener").mockImplementation((type, listener) => {
      if (type === "storage" && typeof listener === "function") {
        storageListeners.push(listener as (event: Event) => void);
      }
    });
    vi.spyOn(window, "removeEventListener").mockImplementation(() => {
      // no-op for test
    });

    const { result } = renderHook(() =>
      usePersistedVersion({ id: "cookies", currentVersion: "2.0" }),
    );
    expect(result.current.isFirstTime).toBe(true);
    expect(result.current.isVisible).toBe(true);
    expect(storageListeners.length).toBeGreaterThan(0);

    act(() => {
      store[`${PERSISTED_VERSION_PREFIX}cookies`] = "2.0";
      storageListeners[0]({
        type: "storage",
        key: `${PERSISTED_VERSION_PREFIX}cookies`,
        newValue: "2.0",
        storageArea: localStorage,
      } as StorageEvent);
    });

    expect(result.current.isVisible).toBe(false);
    expect(result.current.previousVersion).toBe("2.0");
  });
});
