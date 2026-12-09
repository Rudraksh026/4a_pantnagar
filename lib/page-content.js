import { randomUUID } from "node:crypto";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";
import sanitizeHtml from "sanitize-html";

const unsafeCssValue =
  /(?:url\s*\(|expression\s*\(|javascript\s*:|@import|behavior\s*:|-moz-binding|\/\*|\\|[<>])/i;
const safeStyleValue = /^(?!.*(?:url\s*\(|expression\s*\(|javascript\s*:|@import|behavior\s*:|-moz-binding|\/\*|\\|[<>]))[^\u0000-\u001f]+$/i;

const safeStyleProperties = [
  "align-content", "align-items", "align-self", "background-color", "border",
  "border-bottom", "border-bottom-color", "border-bottom-left-radius",
  "border-bottom-right-radius", "border-bottom-style", "border-bottom-width",
  "border-color", "border-left", "border-left-color", "border-left-style",
  "border-left-width", "border-radius", "border-right", "border-right-color",
  "border-right-style", "border-right-width", "border-style", "border-top",
  "border-top-color", "border-top-left-radius", "border-top-right-radius",
  "border-top-style", "border-top-width", "border-width", "box-shadow",
  "color", "column-gap", "cursor", "display", "flex", "flex-basis",
  "flex-direction", "flex-grow", "flex-shrink", "flex-wrap", "font-family",
  "font-size", "font-style", "font-weight", "gap", "grid-auto-flow",
  "grid-column", "grid-row", "grid-template-columns", "grid-template-rows",
  "height", "justify-content", "line-height", "list-style-position",
  "list-style-type", "margin", "margin-bottom", "margin-left", "margin-right",
  "margin-top", "max-height", "max-width", "min-height", "min-width",
  "object-fit", "opacity", "overflow", "overflow-wrap", "overflow-x",
  "overflow-y", "padding", "padding-bottom", "padding-left", "padding-right",
  "padding-top", "row-gap", "text-align", "text-decoration", "text-transform",
  "vertical-align", "visibility", "white-space", "width", "word-break",
];

const allowedStyles = {
  "*": Object.fromEntries(
    safeStyleProperties.map((property) => [property, [safeStyleValue]])
  ),
};

const htmlOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "img", "video", "source", "iframe", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td", "caption",
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    "*": ["style"],
    img: ["src", "alt", "width", "height", "loading", "style"],
    video: ["src", "controls", "width", "height", "poster", "style"],
    source: ["src", "type"],
    iframe: ["src", "width", "height", "frameborder", "allowfullscreen"],
    th: ["scope", "style"],
    td: ["colspan", "rowspan", "style"],
  },
  allowedStyles,
  allowedIframeHostnames: ["www.youtube.com", "youtube.com", "player.vimeo.com", "vimeo.com"],
};

export class PageContentCssError extends Error {
  constructor() {
    super("Invalid CSS in a style block");
    this.name = "PageContentCssError";
  }
}

function sanitizeStylesheet(css) {
  let stylesheet;
  try {
    stylesheet = postcss.parse(css);
  } catch {
    throw new PageContentCssError();
  }

  stylesheet.walk((node) => {
    if (node.type === "comment") {
      node.remove();
      return;
    }

    if (node.type === "rule") {
      if (unsafeCssValue.test(node.selector)) {
        node.remove();
        return;
      }

      try {
        node.selector = selectorParser((selectors) => {
          selectors.each((selector) => {
            selector.prepend(selectorParser.combinator({ value: " " }));
            selector.prepend(selectorParser.className({ value: "page-content" }));
          });
        }).processSync(node.selector);
      } catch {
        node.remove();
      }
      return;
    }

    if (node.type === "atrule") {
      if (
        !["media", "supports"].includes(node.name.toLowerCase()) ||
        unsafeCssValue.test(node.params)
      ) {
        node.remove();
      }
      return;
    }

    if (node.type === "decl") {
      if (
        !safeStyleProperties.includes(node.prop.toLowerCase()) ||
        unsafeCssValue.test(node.value)
      ) {
        node.remove();
      }
      return;
    }

    if (node.type !== "root") node.remove();
  });

  stylesheet.walk((node) => {
    if (
      (node.type === "rule" || node.type === "atrule") &&
      (!node.nodes || !node.nodes.some((child) => child.type !== "comment"))
    ) {
      node.remove();
    }
  });

  return stylesheet.toString();
}

export function sanitizePageContent(content = "") {
  const styleBlocks = [];
  const tokenPrefix = `PAGESTYLE${randomUUID().replaceAll("-", "")}`;
  const htmlWithoutStyles = String(content).replace(
    /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi,
    (_match, css) => {
      const token = `${tokenPrefix}${styleBlocks.length}END`;
      styleBlocks.push({ token, css: sanitizeStylesheet(css) });
      return token;
    }
  );

  const sanitizedHtml = sanitizeHtml(htmlWithoutStyles, htmlOptions);
  return styleBlocks.reduce(
    (html, { token, css }) =>
      html.replace(token, css ? `<style>${css}</style>` : ""),
    sanitizedHtml
  );
}
