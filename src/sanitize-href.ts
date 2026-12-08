const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * Validates a URL/href before rendering it onto `<a href>` to block unsafe schemes
 * such as `javascript:` or `data:`. Allows relative paths, fragments, and `http(s):`,
 * `mailto:`, `tel:` URLs.
 */
export const sanitizeHref = (href?: string | null): string | undefined => {
  if (!href) {
    return undefined;
  }

  const trimmed = href.trim();
  if (!trimmed) {
    return undefined;
  }

  // Strip ASCII control characters and whitespace when checking for a scheme.
  // eslint-disable-next-line no-control-regex
  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, "");
  if (
    normalized.startsWith("/") ||
    normalized.startsWith("#") ||
    normalized.startsWith("?") ||
    normalized.startsWith("./") ||
    normalized.startsWith("../")
  ) {
    // Disallow protocol-relative URLs like `//evil.example`? Wait: `//` is valid relative-protocol in some apps,
    // or if we want to allow `/` paths, `//` is still http/https on the page's protocol.
    return trimmed;
  }

  try {
    const parsed = new URL(normalized, "https://vedhaslabs.local");
    // If the input had an explicit scheme (contains `:`), verify it is in SAFE_PROTOCOLS.
    const colonIndex = normalized.indexOf(":");
    const slashIndex = normalized.indexOf("/");
    if (colonIndex !== -1 && (slashIndex === -1 || colonIndex < slashIndex)) {
      return SAFE_PROTOCOLS.has(parsed.protocol) ? trimmed : undefined;
    }
    return trimmed;
  } catch {
    return undefined;
  }
};
