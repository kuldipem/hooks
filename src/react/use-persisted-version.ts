import { useState, useSyncExternalStore } from "react";
import {
  getPersistedVersion,
  PERSISTED_VERSION_PREFIX,
  setPersistedVersion,
  type PersistedVersionOptions,
} from "../persisted-version";
import { subscribeLocalStorageKey } from "../subscribe-local-storage-key";

export type UsePersistedVersionProps = {
  id: string;
  currentVersion: string;
  cookieFallback?: boolean;
};

export type UsePersistedVersionResult = {
  readonly isVisible: boolean;
  readonly isFirstTime: boolean;
  readonly isVersionUpdate: boolean;
  readonly previousVersion: string | null;
  readonly acknowledge: () => void;
};

export function usePersistedVersion(props: UsePersistedVersionProps): UsePersistedVersionResult {
  const options: PersistedVersionOptions | undefined = props.cookieFallback
    ? { cookieFallback: true }
    : undefined;

  const [isDismissed, setIsDismissed] = useState(false);
  const storageKey = `${PERSISTED_VERSION_PREFIX}${props.id}`;

  const storedVersion = useSyncExternalStore(
    (onStore) => subscribeLocalStorageKey(storageKey, () => onStore()),
    () => getPersistedVersion(props.id, options),
    () => props.currentVersion,
  );

  const isFirstTime = storedVersion === null;
  const isVersionUpdate = storedVersion !== null && storedVersion !== props.currentVersion;
  const isVisible = !isDismissed && (isFirstTime || isVersionUpdate);

  const acknowledge = () => {
    setPersistedVersion(props.id, props.currentVersion, options);
    setIsDismissed(true);
  };

  return {
    isVisible,
    isFirstTime,
    isVersionUpdate,
    previousVersion: storedVersion,
    acknowledge,
  };
}
