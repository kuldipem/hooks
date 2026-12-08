import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { subscribeLocalStorageKey } from "./subscribe-local-storage-key";

function storageEvent(init: {
  key: string | null;
  newValue: string | null;
  storageArea: Storage | null;
}): StorageEvent {
  return {
    type: "storage",
    key: init.key,
    newValue: init.newValue,
    storageArea: init.storageArea,
  } as StorageEvent;
}

describe("subscribeLocalStorageKey", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is a no-op when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    const unsubscribe = subscribeLocalStorageKey("k", vi.fn());
    expect(() => unsubscribe()).not.toThrow();
  });

  it("is a no-op when addEventListener is missing", () => {
    vi.stubGlobal("window", { localStorage: {} });
    const unsubscribe = subscribeLocalStorageKey("k", vi.fn());
    expect(() => unsubscribe()).not.toThrow();
  });

  it("notifies on matching key and ignores others", () => {
    const localStorage = {} as Storage;
    const listeners = new Map<string, Set<(event: Event) => void>>();

    vi.stubGlobal("window", {
      localStorage,
      addEventListener: vi.fn((type: string, listener: (event: Event) => void) => {
        const set = listeners.get(type) ?? new Set();
        set.add(listener);
        listeners.set(type, set);
      }),
      removeEventListener: vi.fn((type: string, listener: (event: Event) => void) => {
        listeners.get(type)?.delete(listener);
      }),
    });

    const onStore = vi.fn();
    const unsubscribe = subscribeLocalStorageKey("theme", onStore);

    const storageListeners = [...(listeners.get("storage") ?? [])];
    expect(storageListeners).toHaveLength(1);

    storageListeners[0](
      storageEvent({
        key: "other",
        newValue: "x",
        storageArea: localStorage,
      }),
    );
    expect(onStore).not.toHaveBeenCalled();

    const match = storageEvent({
      key: "theme",
      newValue: '"dark"',
      storageArea: localStorage,
    });
    storageListeners[0](match);
    expect(onStore).toHaveBeenCalledWith(match);

    const clear = storageEvent({
      key: null,
      newValue: null,
      storageArea: localStorage,
    });
    storageListeners[0](clear);
    expect(onStore).toHaveBeenCalledWith(clear);

    unsubscribe();
    onStore.mockClear();
    const remaining = [...(listeners.get("storage") ?? [])];
    for (const listener of remaining) {
      listener(match);
    }
    expect(onStore).not.toHaveBeenCalled();
  });
});
