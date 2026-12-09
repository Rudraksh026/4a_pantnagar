import { describe, expect, it } from "vitest";
import {
  PageContentCssError,
  sanitizePageContent,
} from "../lib/page-content.js";

describe("sanitizePageContent", () => {
  it("keeps safe inline styles and scopes style blocks to page content", () => {
    const result = sanitizePageContent(
      '<style>h1, p { color: red; background-image: url(https://example.com/image.png); } @import url(https://example.com/style.css);</style><p style="color: blue; position: fixed">Hello</p>'
    );

    expect(result).toMatch(/\.page-content h1,\s*\.page-content\s+p/);
    expect(result).toContain("color: red");
    expect(result).not.toContain("background-image");
    expect(result).not.toContain("@import");
    expect(result).toContain('style="color:blue"');
    expect(result).not.toContain("position");
  });

  it("rejects malformed CSS in a style block", () => {
    expect(() => sanitizePageContent("<style>h1 { color: red</style>")).toThrow(
      PageContentCssError
    );
  });

  it("continues removing script elements", () => {
    const result = sanitizePageContent("<p>Safe</p><script>alert(1)</script>");

    expect(result).toContain("<p>Safe</p>");
    expect(result).not.toContain("<script");
    expect(result).not.toContain("alert(1)");
  });
});
