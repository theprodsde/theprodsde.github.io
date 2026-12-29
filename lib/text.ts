import { Marked, Renderer } from "marked";
import sanitizeHtml from "sanitize-html";

export function mdToHtml(md: string, repositoryUrl?: string): string {
  let tableIndex = 0;
  let diagramIndex = 0;
  const markdown = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const code = `<pre tabindex="0"><code>${escaped}\n</code></pre>`;
        if (lang?.trim().toLowerCase() !== "mermaid") return code;
        return `<figure class="markdown-diagram" data-mermaid="true">
          <figcaption><p role="status">Diagram source is available below. Enable JavaScript to render it.</p></figcaption>
          <div class="mermaid-canvas" role="region" aria-label="Scrollable diagram ${++diagramIndex}" tabindex="0"></div>
          <details open><summary>Diagram source</summary>${code}</details>
        </figure>`;
      },
      table(token) {
        const table = Renderer.prototype.table.call(this, token);
        return `<div class="markdown-table" role="region" aria-label="Scrollable table ${++tableIndex}" tabindex="0">${table}</div>`;
      },
      tablecell(token) {
        const header = token.header && token.text.trim().length > 0;
        const cell = Renderer.prototype.tablecell.call(this, { ...token, header });
        return header ? cell.replace("<th", '<th scope="col"') : cell;
      },
    },
  });

  return sanitizeHtml(markdown.parse(md, { async: false }), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "details", "summary"],
    allowedAttributes: {
      a: ["href", "name", "title"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      div: ["class", "role", "aria-label", "tabindex"],
      figure: ["class", "data-mermaid"],
      p: ["role"],
      details: ["open"],
      pre: ["tabindex"],
      th: ["scope", "style"],
      td: ["style"],
      ol: ["start"],
    },
    allowedClasses: { div: ["markdown-table", "mermaid-canvas"], figure: ["markdown-diagram"] },
    allowedStyles: { th: { "text-align": [/^(left|right|center)$/] }, td: { "text-align": [/^(left|right|center)$/] } },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, ...(attribs.href ? { href: resolveReadmeUrl(attribs.href, repositoryUrl, "blob") } : {}) },
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(attribs.src ? { src: resolveReadmeUrl(attribs.src, repositoryUrl, "raw") } : {}),
          alt: attribs.alt ?? "", loading: "lazy", decoding: "async",
        },
      }),
    },
  }).trim();
}

function resolveReadmeUrl(url: string, repositoryUrl: string | undefined, kind: "blob" | "raw") {
  if (!repositoryUrl || url.startsWith("#") || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url)) return url;
  return new URL(url, `${repositoryUrl}/${kind}/HEAD/`).href;
}

export function articleContent(markdown: string) {
  const headings: { id: string; title: string; level: number }[] = [];
  const ids = new Set<string>();
  const html = mdToHtml(markdown).replace(/<pre\b[\s\S]*?<\/pre>|<h([23])>([\s\S]*?)<\/h\1>/g, (match, level: string | undefined, content: string | undefined) => {
    if (!level || content === undefined) return match;
    const title = stripHtml(content);
    const slug = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "heading";
    const base = `section-${slug}`;
    let id = base;
    let suffix = 2;
    while (ids.has(id)) id = `${base}-${suffix++}`;
    ids.add(id);
    headings.push({ id, title, level: Number(level) });
    return `<h${level} id="${id}" tabindex="-1">${content}</h${level}>`;
  });
  return { html, headings };
}

export function estimateReadingTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function truncate(text: string, length: number): string {
  return text.length > length ? text.slice(0, length) + "…" : text;
}
