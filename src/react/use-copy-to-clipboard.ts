import { useEffect, useRef, useState } from "react";
import { copyTextToClipboard } from "../copy-to-clipboard";

export type UseCopyToClipboardOptions = {
  durationMs?: number;
};

export type UseCopyToClipboardResult<T extends string = string> = {
  copied: boolean;
  copiedKey: T | null;
  copy: (text: string, key?: T) => Promise<boolean>;
};

export function useCopyToClipboard<T extends string = string>(
  options?: UseCopyToClipboardOptions,
): UseCopyToClipboardResult<T> {
  const [copied, setCopied] = useState(false);
  const [copiedKey, setCopiedKey] = useState<T | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const durationMs = options?.durationMs ?? 2500;

  useEffect(
    () => () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    },
    [],
  );

  const copy = async (text: string, key?: T): Promise<boolean> => {
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      return false;
    }
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }
    setCopied(true);
    setCopiedKey(key ?? null);
    resetTimerRef.current = setTimeout(() => {
      setCopied(false);
      setCopiedKey(null);
      resetTimerRef.current = null;
    }, durationMs);
    return true;
  };

  return { copied, copiedKey, copy };
}
