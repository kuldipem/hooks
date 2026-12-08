import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  getPersistedVersion,
  PERSISTED_VERSION_PREFIX,
  setPersistedVersion,
} from "./persisted-version";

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

describe("persisted-version helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reads and writes localStorage under vl-pv- prefix", () => {
    const store: Record<string, string> = {};
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    vi.stubGlobal("document", { cookie: "" });

    expect(getPersistedVersion("cookies")).toBeNull();
    setPersistedVersion("cookies", "1.2");
    expect(store[`${PERSISTED_VERSION_PREFIX}cookies`]).toBe("1.2");
    expect(getPersistedVersion("cookies")).toBe("1.2");
    expect(document.cookie).toBe("");
  });

  it("falls back to cookie when cookieFallback and localStorage empty", () => {
    const store: Record<string, string> = {};
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    const key = `${PERSISTED_VERSION_PREFIX}privacy`;
    vi.stubGlobal("document", {
      cookie: `${key}=2.0`,
    });

    expect(getPersistedVersion("privacy", { cookieFallback: true })).toBe("2.0");
  });

  it("writes cookie when cookieFallback is true", () => {
    const store: Record<string, string> = {};
    let cookie = "";
    vi.stubGlobal("window", { localStorage: mockLocalStorage(store) });
    vi.stubGlobal("document", {
      get cookie() {
        return cookie;
      },
      set cookie(value: string) {
        cookie = value;
      },
    });

    setPersistedVersion("privacy", "3.0", { cookieFallback: true });
    expect(store[`${PERSISTED_VERSION_PREFIX}privacy`]).toBe("3.0");
    expect(cookie).toContain(`${PERSISTED_VERSION_PREFIX}privacy=3.0`);
    expect(cookie).toContain("Max-Age=31536000");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("SameSite=Lax");
  });
});
