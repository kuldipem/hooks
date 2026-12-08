import { useEffect } from "react";
import { isEscapeKey } from "../escape-key";

export function useEscapeKey(onEscape: () => void, isEnabled = true): void {
  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEscapeKey(event)) {
        onEscape();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onEscape, isEnabled]);
}
