import { useCallback, useEffect, useState } from "react";
import {
  getJsonLocalStorageItem,
  removeLocalStorageItem,
  setJsonLocalStorageItem,
} from "../local-storage";
import { subscribeLocalStorageKey } from "../subscribe-local-storage-key";

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((previous: T) => T)) => void, () => void] {
  const [value, setValueState] = useState<T>(initialValue);

  useEffect(() => {
    const stored = getJsonLocalStorageItem<T>(key);
    if (stored !== null) {
      setValueState(stored);
    }
  }, [key]);

  useEffect(() => {
    return subscribeLocalStorageKey(key, (event) => {
      if (event.key === null || event.newValue === null) {
        setValueState(initialValue);
        return;
      }
      try {
        setValueState(JSON.parse(event.newValue) as T);
      } catch {
        setValueState(initialValue);
      }
    });
  }, [key, initialValue]);

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      setValueState((previous) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(previous) : next;
        if (!setJsonLocalStorageItem(key, resolved)) {
          return previous;
        }
        return resolved;
      });
    },
    [key],
  );

  const remove = useCallback(() => {
    removeLocalStorageItem(key);
    setValueState(initialValue);
  }, [key, initialValue]);

  return [value, setValue, remove];
}
