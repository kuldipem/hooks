export type LocalStorageKeyListener = (event: StorageEvent) => void;

export function subscribeLocalStorageKey(
  key: string,
  onStore: LocalStorageKeyListener,
): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.addEventListener !== "function" ||
    typeof window.removeEventListener !== "function"
  ) {
    return () => {
      // no-op
    };
  }

  const listener = (event: StorageEvent) => {
    const area = event.storageArea;
    const isLocal = area == null || area === window.localStorage;
    if (!isLocal) {
      return;
    }
    if (event.key !== key && event.key !== null) {
      return;
    }
    onStore(event);
  };

  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("storage", listener);
  };
}
