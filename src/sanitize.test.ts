import { describe, expect, it } from "vite-plus/test";

import { sanitizeHref } from "./sanitize-href";
import { sanitizeHtml } from "./sanitize-html";

describe("sanitizeHref", () => {
  it("allows safe relative, fragment, and standard protocols", () => {
    expect(sanitizeHref("/docs/guide")).toBe("/docs/guide");
    expect(sanitizeHref("#section-1")).toBe("#section-1");
    expect(sanitizeHref("https://vedhaslabs.com/about")).toBe("https://vedhaslabs.com/about");
    expect(sanitizeHref("mailto:hello@vedhaslabs.com")).toBe("mailto:hello@vedhaslabs.com");
    expect(sanitizeHref("tel:+1234567890")).toBe("tel:+1234567890");
  });

  it("blocks javascript:, vbscript:, and data: URLs", () => {
    expect(sanitizeHref("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeHref("  JaVaScRiPt:alert(1)")).toBeUndefined();
    expect(sanitizeHref("data:text/html,<script>alert(1)</script>")).toBeUndefined();
    expect(sanitizeHref("vbscript:msgbox(1)")).toBeUndefined();
    expect(sanitizeHref("")).toBeUndefined();
    expect(sanitizeHref(null)).toBeUndefined();
  });
});

describe("sanitizeHtml", () => {
  it("removes scripts, iframes, inline event handlers, and javascript: URIs", () => {
    const dirty =
      '<p>Hello</p><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)" onclick="alert(2)">Link</a>';
    const clean = sanitizeHtml(dirty);
    expect(clean).toContain("<p>Hello</p>");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("javascript:");
  });
});
