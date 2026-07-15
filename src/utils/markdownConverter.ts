import TurndownService from "turndown";
// @ts-expect-error - no types for this plugin
import { gfm } from "turndown-plugin-gfm";
import type { IgnoreOptions } from "../types";

const EXCLUDE_SELECTORS: Record<keyof IgnoreOptions, string[]> = {
  header: ["header", "[role='banner']", ".site-header", ".app-header", ".page-header"],
  navbar: ["nav", "[role='navigation']", ".navbar", ".site-nav", ".main-nav"],
  sidebar: ["aside", "[role='complementary']", ".sidebar", ".side-bar"],
  footer: ["footer", "[role='contentinfo']", ".site-footer", ".page-footer"],
};

export function buildExcludedSelectorList(options: IgnoreOptions): string[] {
  const list: string[] = [];
  (Object.keys(options) as (keyof IgnoreOptions)[]).forEach((key) => {
    if (options[key]) list.push(...EXCLUDE_SELECTORS[key]);
  });
  return list;
}

/**
 * Clones a root element, strips out excluded sections (header/nav/sidebar/footer)
 * according to the provided options, and returns the cleaned clone.
 */
export function cleanCloneForExtraction(root: HTMLElement, options: IgnoreOptions): HTMLElement {
  const clone = root.cloneNode(true) as HTMLElement;
  const selectors = buildExcludedSelectorList(options);
  if (selectors.length) {
    clone.querySelectorAll(selectors.join(",")).forEach((node) => node.remove());
  }
  // Remove scripts/styles/noscript for safety & cleanliness
  clone.querySelectorAll("script, style, noscript, template").forEach((n) => n.remove());
  return clone;
}

let turndownInstance: TurndownService | null = null;

function getTurndown(): TurndownService {
  if (turndownInstance) return turndownInstance;
  const service = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    emDelimiter: "*",
    linkStyle: "inlined",
  });
  service.use(gfm);

  // Keep line breaks inside <br> as markdown breaks
  service.addRule("lineBreak", {
    filter: "br",
    replacement: () => "  \n",
  });

  // Preserve figure/figcaption nicely
  service.addRule("figure", {
    filter: (node) => node.nodeName === "FIGURE",
    replacement: (content) => `\n\n${content.trim()}\n\n`,
  });

  turndownInstance = service;
  return service;
}

export interface MarkdownOptions {
  ignore: IgnoreOptions;
  includeFrontMatter: boolean;
  pageTitle?: string;
  pageUrl?: string;
}

export function htmlElementToMarkdown(root: HTMLElement, options: MarkdownOptions): string {
  const cleaned = cleanCloneForExtraction(root, options.ignore);
  const turndown = getTurndown();
  let markdown = turndown.turndown(cleaned.innerHTML || cleaned.outerHTML);

  // Collapse 3+ blank lines to 2
  markdown = markdown.replace(/\n{3,}/g, "\n\n").trim();

  if (options.includeFrontMatter) {
    const date = new Date().toISOString();
    const front = [
      "---",
      `title: "${(options.pageTitle || document.title || "Untitled Page").replace(/"/g, '\\"')}"`,
      `source: "${options.pageUrl || window.location.href}"`,
      `scraped_at: "${date}"`,
      "---",
      "",
    ].join("\n");
    markdown = front + "\n" + markdown;
  }

  return markdown;
}

export function downloadMarkdown(markdown: string, filename: string) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  triggerDownload(blob, filename);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
