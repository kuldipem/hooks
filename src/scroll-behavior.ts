/** Returns `"auto"` when `prefers-reduced-motion: reduce` is active, otherwise `"smooth"`. */
export const getScrollBehavior = (): ScrollBehavior => {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "auto";
  }
  return "smooth";
};
