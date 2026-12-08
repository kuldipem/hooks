import { useEffect, useState } from "react";
import { isScrollExceeded } from "../scroll-threshold";

export function useScrollThreshold(thresholdPx: number): boolean {
  const [isExceeded, setIsExceeded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsExceeded(isScrollExceeded(window.scrollY, thresholdPx));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [thresholdPx]);

  return isExceeded;
}
