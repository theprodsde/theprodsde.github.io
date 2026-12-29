import { describe, expect, it } from "vitest";
import { estimateReadingTime, mdToHtml, stripHtml, truncate } from "@/lib/text";

describe("mdToHtml", () => {
  it("renders GFM tables with scoped headers and a keyboard-scrollable region", () => {
    const html = mdToHtml('| Action | Meaning |\n| --- | --- |\n| **restore** | Inject `context` |');
    expect(html).toContain('role="region" aria-label="Scrollable table 1" tabindex="0"');
    expect(html).toContain('<table>');
    expect(html).toContain('<th scope="col">Action</th>');
    expect(html).toContain('<td><strong>restore</strong></td>');
    expect(html).toContain('<td>Inject <code>context</code></td>');
  });

  it("marks only Mermaid fences for enhancement and preserves their readable source", () => {
    const html = mdToHtml('```mermaid\nflowchart LR\nA[Read] --> B[Learn]\n```\n\n```text\nflowchart LR\n```');
    expect(html.match(/data-mermaid="true"/g)).toHaveLength(1);
    expect(html).toContain('<summary>Diagram source</summary>');
    expect(html).toContain('A[Read] --&gt; B[Learn]');
    expect(html).toContain('<pre tabindex="0"><code>flowchart LR\n</code></pre>');
  });

  it("removes active HTML and unsafe URLs while keeping useful Markdown structure", () => {
    const html = mdToHtml('<script>alert(1)</script>\n\n[Unsafe](javascript:alert%281%29)\n\n[Guide](https://example.com/guide)\n\n<img src="x" onerror="alert(1)">\n\n1. First\n   - Nested\n2. Second');
    expect(html).not.toMatch(/<script|onerror|javascript:/);
    expect(html).toContain('<a href="https://example.com/guide">Guide</a>');
    expect(html).toContain('<ol>');
    expect(html).toMatch(/<li>First\s*<ul>\s*<li>Nested<\/li>/);
  });

  it("resolves README images and documents against their repository, not the portfolio route", () => {
    const html = mdToHtml('![Demo](docs/demo.gif)\n\n[Guide](docs/guide.md)\n\n[Section](#setup)\n\n[Unsafe](javascript:alert%281%29)', 'https://github.com/example/project');
    expect(html).toContain('src="https://github.com/example/project/raw/HEAD/docs/demo.gif"');
    expect(html).toContain('href="https://github.com/example/project/blob/HEAD/docs/guide.md"');
    expect(html).toContain('href="#setup"');
    expect(html).not.toContain("javascript:");
  });

  it("keeps fenced examples literal and keyboard-scrollable rather than creating headings or lists", () => {
    const html = mdToHtml('## Setup\n\n```python\n# A comment\n- not a list\n`literal`\n\nprint("<tag> & value")\n```');
    expect(html).toContain('<pre tabindex="0"><code># A comment\n- not a list\n`literal`\n\nprint("&lt;tag&gt; &amp; value")\n</code></pre>');
    expect(html).not.toContain("<h1>");
    expect(html).not.toContain("<li>");
    expect(html).toContain("<h2>Setup</h2>");
  });

  it("keeps inline code inside valid list items without treating its contents as markup", () => {
    const html = mdToHtml('- **Latency** for `resolve()`\n- Use `**literal** <tag>`\n\n```text\n`example`\n```');
    expect(html).toMatch(/<ul>\s*<li><strong>Latency<\/strong> for <code>resolve\(\)<\/code><\/li>\s*<li>Use <code>\*\*literal\*\* &lt;tag&gt;<\/code><\/li>/);
    expect(html).not.toContain("<ul><code>");
  });
});

describe("estimateReadingTime", () => {
  it("rounds to the nearest minute at 200 words/minute", () => {
    const text = Array(400).fill("word").join(" ");
    expect(estimateReadingTime(text)).toBe(2);
  });

  it("never returns less than 1 minute", () => {
    expect(estimateReadingTime("one two three")).toBe(1);
    expect(estimateReadingTime("")).toBe(1);
  });

  it("ignores extra whitespace between words", () => {
    expect(estimateReadingTime("word   word\n\nword")).toBe(1);
  });
});

describe("stripHtml", () => {
  it("removes tags and collapses whitespace", () => {
    expect(stripHtml("<p>Hello   <b>world</b></p>")).toBe("Hello world");
  });

  it("returns plain text unchanged", () => {
    expect(stripHtml("just text")).toBe("just text");
  });
});

describe("truncate", () => {
  it("leaves short text untouched", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("truncates and appends an ellipsis when text exceeds the limit", () => {
    expect(truncate("abcdefghij", 5)).toBe("abcde…");
  });
});
