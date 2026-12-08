/**
 * Strips high-risk active HTML constructs (`<script>`, `<iframe>`, `<object>`, `<embed>`,
 * inline `on*` event handlers, and `javascript:`/`data:text/html` URIs) before rendering
 * trusted CMS/markdown HTML via `dangerouslySetInnerHTML`.
 */
export const sanitizeHtml = (html: string): string => {
  if (!html) {
    return "";
  }

  return html
    .replaceAll(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/giu, "")
    .replaceAll(/<(iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/giu, "")
    .replaceAll(/<(iframe|object|embed)\b[^>]*\/?>/giu, "")
    .replaceAll(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/giu, "")
    .replaceAll(
      /\s+(href|src|xlink:href|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html):[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html):[^']*'|[^\s>]*?(?:javascript|vbscript):[^\s>]*)/giu,
      "",
    );
};
