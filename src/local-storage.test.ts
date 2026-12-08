import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  getJsonLocalStorageItem,
  getLocalStorageItem,
  removeLocalStorageItem,
  setJsonLocalStorageItem,
  setLocalStorageItem,
} from "./local-storage";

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

describe("local-storage helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("getLocalStorageItem returns null when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    expect(getLocalStorageItem("k")).toBeNull();
  });

  it("round-trips string values", () => {
    const store: Record<string, string> = {};
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    expect(setLocalStorageItem("k", "v")).toBe(true);
    expect(getLocalStorageItem("k")).toBe("v");
    expect(removeLocalStorageItem("k")).toBe(true);
    expect(getLocalStorageItem("k")).toBeNull();
  });

  it("returns false when setItem throws", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: vi.fn(),
        setItem: vi.fn(() => {
          throw new Error("quota");
        }),
        removeItem: vi.fn(),
      },
    });
    expect(setLocalStorageItem("k", "v")).toBe(false);
  });

  it("round-trips JSON values", () => {
    const store: Record<string, string> = {};
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    expect(setJsonLocalStorageItem("prefs", { theme: "dark" })).toBe(true);
    expect(getJsonLocalStorageItem<{ theme: string }>("prefs")).toEqual({ theme: "dark" });
  });

  it("getJsonLocalStorageItem returns null for invalid JSON", () => {
    const store = { bad: "{" };
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    expect(getJsonLocalStorageItem("bad")).toBeNull();
  });
});
