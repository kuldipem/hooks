import { getLocalStorageItem, setLocalStorageItem } from "./local-storage";

export const PERSISTED_VERSION_PREFIX = "vl-pv-";

export type PersistedVersionOptions = {
  cookieFallback?: boolean;
};

function versionKey(id: string): string {
  return `${PERSISTED_VERSION_PREFIX}${id}`;
}

function readCookie(key: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  try {
    const cookieString = document.cookie;
    if (!cookieString) {
      return null;
    }
    for (const entry of cookieString.split("; ")) {
      const [cookieKey, ...valParts] = entry.split("=");
      if (cookieKey === key) {
        return decodeURIComponent(valParts.join("="));
      }
    }
  } catch {
    return null;
  }
  return null;
}

function writeCookie(key: string, value: string): void {
  if (typeof document === "undefined") {
    return;
  }
  try {
    document.cookie = `${key}=${encodeURIComponent(value)}; Max-Age=31536000; Path=/; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function getPersistedVersion(id: string, options?: PersistedVersionOptions): string | null {
  const key = versionKey(id);
  const fromStorage = getLocalStorageItem(key);
  if (fromStorage !== null) {
    return fromStorage;
  }
  if (options?.cookieFallback) {
    return readCookie(key);
  }
  return null;
}

export function setPersistedVersion(
  id: string,
  version: string,
  options?: PersistedVersionOptions,
): void {
  const key = versionKey(id);
  setLocalStorageItem(key, version);
  if (options?.cookieFallback) {
    writeCookie(key, version);
  }
}
