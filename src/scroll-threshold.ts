export function isScrollExceeded(scrollY: number, thresholdPx: number): boolean {
  if (!Number.isFinite(thresholdPx)) {
    return false;
  }
  return scrollY > thresholdPx;
}
