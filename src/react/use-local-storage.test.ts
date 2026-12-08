/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useLocalStorage } from "./use-local-storage";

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

describe("useLocalStorage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses initialValue when empty and persists updates", () => {
    const store: Record<string, string> = {};
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });

    const { result } = renderHook(() => useLocalStorage("theme", "light"));
    expect(result.current[0]).toBe("light");

    act(() => {
      result.current[1]("dark");
    });
    expect(result.current[0]).toBe("dark");
    expect(store.theme).toBe(JSON.stringify("dark"));

    act(() => {
      result.current[1]((prev) => `${prev}-mode`);
    });
    expect(result.current[0]).toBe("dark-mode");
  });

  it("reads existing JSON value", () => {
    const store = { count: JSON.stringify(3) };
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    const { result } = renderHook(() => useLocalStorage("count", 0));
    expect(result.current[0]).toBe(3);
  });

  it("remove resets to initialValue", () => {
    const store = { flag: JSON.stringify(true) };
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    const { result } = renderHook(() => useLocalStorage("flag", false));

    act(() => {
      result.current[2]();
    });
    expect(result.current[0]).toBe(false);
    expect(store.flag).toBeUndefined();
  });

  it("leaves state unchanged when setItem fails", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(() => {
          throw new Error("quota");
        }),
        removeItem: vi.fn(),
      },
    });
    const { result } = renderHook(() => useLocalStorage("x", 1));
    act(() => {
      result.current[1](2);
    });
    expect(result.current[0]).toBe(1);
  });

  it("updates from a foreign-tab storage event", () => {
    const store: Record<string, string> = {};
    const localStorage = mockLocalStorage(store) as unknown as Storage;
    const storageListeners: Array<(event: Event) => void> = [];
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: localStorage,
    });
    const addSpy = vi.spyOn(window, "addEventListener").mockImplementation((type, listener) => {
      if (type === "storage" && typeof listener === "function") {
        storageListeners.push(listener as (event: Event) => void);
      }
    });
    vi.spyOn(window, "removeEventListener").mockImplementation(() => {
      // no-op for test
    });

    const { result } = renderHook(() => useLocalStorage("theme", "light"));
    expect(storageListeners.length).toBeGreaterThan(0);

    act(() => {
      storageListeners[0]({
        type: "storage",
        key: "theme",
        newValue: JSON.stringify("dark"),
        storageArea: localStorage,
      } as StorageEvent);
    });
    expect(result.current[0]).toBe("dark");
    addSpy.mockRestore();
  });

  it("resets to initialValue when storage is cleared", () => {
    const store = { theme: JSON.stringify("dark") };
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

    const { result } = renderHook(() => useLocalStorage("theme", "light"));

    act(() => {
      storageListeners[0]({
        type: "storage",
        key: null,
        newValue: null,
        storageArea: localStorage,
      } as StorageEvent);
    });
    expect(result.current[0]).toBe("light");
  });
});
