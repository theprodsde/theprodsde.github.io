import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDirectPosts } from "@/lib/posts";
import { mdToHtml } from "@/lib/text";

describe("NeetCode 150 learning resources", () => {
  const resourcesDir = path.join(
    process.cwd(),
    "public",
    "resources",
    "neetcode-150",
  );

  it("publishes both resources at their public URLs", () => {
    expect(
      fs.existsSync(path.join(resourcesDir, "NeetCode150_Interactive.html")),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(resourcesDir, "NeetCode150_Python.pptx")),
    ).toBe(true);
  });

  it("lists the tagged guide with usable links to both formats", () => {
    const post = getDirectPosts().find(
      (candidate) => candidate.slug === "neetcode-150-python-study-guide",
    );

    expect(post).toBeDefined();
    if (!post?.content) {
      throw new Error("Expected the direct study guide to contain content.");
    }

    expect(post.tags).toEqual([
      "python",
      "data structures and algorithms",
      "coding interviews",
      "NeetCode 150",
    ]);

    const html = mdToHtml(post.content);
    expect(html).toContain(
      'href="/resources/neetcode-150/NeetCode150_Interactive.html"',
    );
    expect(html).toContain(
      'href="/resources/neetcode-150/NeetCode150_Python.pptx"',
    );
    expect(html).toContain(
      'href="https://neetcode.io/practice?list=neetcode150"',
    );
    expect(html).toContain("NeetCode 150 problem list");
  });

  it("identifies the interactive guide as an independent TheProdSDE resource", () => {
    const interactivePath = path.join(
      process.cwd(),
      "public",
      "resources",
      "neetcode-150",
      "NeetCode150_Interactive.html",
    );
    const html = fs.readFileSync(interactivePath, "utf-8");

    expect(html).toContain('<meta name="author" content="TheProdSDE"');
    expect(html).toContain('<meta name="keywords"');
    expect(html).toContain('alt="TheProdSDE"');
    expect(html).toContain(
      'href="https://neetcode.io/practice?list=neetcode150"',
    );
    expect(html).toContain("Problem list created by");
    expect(html).toContain("Not affiliated with NeetCode or LeetCode");
  });

  it("publishes matching canonical and Open Graph URLs with crawlable guide content", () => {
    const interactivePath = path.join(
      resourcesDir,
      "NeetCode150_Interactive.html",
    );
    const html = fs.readFileSync(interactivePath, "utf-8");
    const guideUrl =
      "https://theprodsde.github.io/resources/neetcode-150/NeetCode150_Interactive.html";

    expect(html).toContain(`<link rel="canonical" href="${guideUrl}">`);
    expect(html).toContain(`<meta property="og:url" content="${guideUrl}">`);
    expect(html).toContain('<section class="seo-overview"');
    expect(html).toContain("The NeetCode 150 collection for Python interview prep");
    expect(html).toContain("available lessons");
    expect(html.indexOf('<section class="seo-overview"')).toBeLessThan(
      html.indexOf('<div class="wrap" id="view">'),
    );
  });

  it("uses the blog theme palette, typography, and focus styling", () => {
    const styles = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150.css"),
      "utf-8",
    );
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );

    expect(html).toContain('<meta name="theme-color" content="#08090D">');
    expect(styles).toMatch(/--bg:\s*#08090D/);
    expect(styles).toMatch(/--panel:\s*#111318/);
    expect(styles).toMatch(/--accent:\s*#C8F04B/);
    expect(styles).toContain("--font-inter");
    expect(styles).toContain("--font-jetbrains");
    expect(styles).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent\)/);
  });

  it("uses the same responsive page gutters as the site", () => {
    const globalStyles = fs.readFileSync(
      path.join(process.cwd(), "app", "globals.css"),
      "utf-8",
    );
    const styles = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150.css"),
      "utf-8",
    );

    expect(globalStyles).toContain(
      "--page-gutter: clamp(0.75rem, 2.5vw, 1.5rem);",
    );
    expect(globalStyles).toMatch(
      /\.container-page\s*\{[\s\S]*?padding-inline:\s*var\(--page-gutter\)/,
    );
    expect(globalStyles).toMatch(
      /\.container-prose\s*\{[\s\S]*?padding-inline:\s*var\(--page-gutter\)/,
    );
    expect(styles).toContain("--page-gutter:clamp(.75rem,2.5vw,1.5rem)");
    expect(styles).toMatch(
      /\.wrap\{[^}]*padding-inline:var\(--page-gutter\)/,
    );
  });

  it("keeps the guide in the site shell and exposes accessible mobile controls", () => {
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );

    expect(html).toContain('<header class="site-header">');
    expect(html).toContain('href="/" aria-label="TheProdSDE home"');
    expect(html).toContain('aria-label="Search problems and techniques"');
    expect(html).toContain('data-close-menu');
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="0"');
  });

  it("matches the site shell without horizontal navigation scrolling", () => {
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );
    const styles = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150.css"),
      "utf-8",
    );

    expect(html).toContain('aria-label="Toggle menu"');
    expect(html).toContain('class="site-mobile-menu"');
    expect(html).toContain('<footer class="site-footer">');
    expect(styles).toMatch(/#nav\{[^}]*overflow-y:auto;overflow-x:hidden/);
    expect(styles).not.toMatch(/(^|})nav\{overflow:auto/);
    expect(styles).toMatch(/\.steps\{[^}]*flex-wrap:wrap/);
  });

  it("keeps the mobile sidebar toggle available on problem lessons", () => {
    const app = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150-app.js"),
      "utf-8",
    );

    expect(app).toMatch(
      /else v\.innerHTML=probView\(D\.problems\[cur\.id-1\]\);\s*v\.insertAdjacentHTML\('afterbegin',menuButton\(\)\);/,
    );
  });

  it("makes sidebar technique groups keyboard-toggleable", () => {
    const app = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150-app.js"),
      "utf-8",
    );

    expect(app).toContain('class="navsec nav-toggle"');
    expect(app).toContain('aria-expanded="');
    expect(app).toContain('aria-controls="\'+groupId+\'"');
    expect(app).toContain("groupId='nav-group-'");
    expect(app).toContain('class="nav-group"');
    expect(app).toContain("data-cat-toggle");
    expect(app).toContain("collapsedCategories");
  });

  it("loads the guide from separate style, app, and data modules", () => {
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );

    expect(html).toContain('<link rel="stylesheet" href="./neetcode-150.css">');
    expect(html).toContain(
      '<script type="module" src="./neetcode-150-app.js"></script>',
    );
    expect(html).not.toContain("<style>");
    expect(html).not.toContain("const D = {");
    expect(
      fs.existsSync(path.join(resourcesDir, "neetcode-150.css")),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(resourcesDir, "neetcode-150-app.js")),
    ).toBe(true);
    expect(
      fs.readFileSync(
        path.join(resourcesDir, "neetcode-150-app.js"),
        "utf-8",
      ),
    ).toContain('import { D } from "./neetcode-150-data.js";');
    expect(
      fs.readFileSync(
        path.join(resourcesDir, "neetcode-150-data.js"),
        "utf-8",
      ),
    ).toMatch(/^export const D = /);
  });

  it("uses only the shared shell logos and vector footer icons", () => {
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );
    const sidebar = html.match(/<div id="side"[^>]*>([\s\S]*?)<div class="sidebar-backdrop"/)?.[1];
    const footer = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)?.[1];

    expect(sidebar).toBeDefined();
    expect(sidebar).not.toContain("theprodsdelogo.jpg");
    expect(html.match(/<img[^>]*theprodsdelogo\.jpg/g)).toHaveLength(2);
    expect(footer).toBeDefined();
    expect(footer?.match(/<svg\b/g)).toHaveLength(9);
  });

  it("opens the problem sidebar as a bounded, dismissible mobile drawer", () => {
    const html = fs.readFileSync(
      path.join(resourcesDir, "NeetCode150_Interactive.html"),
      "utf-8",
    );
    const styles = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150.css"),
      "utf-8",
    );
    const app = fs.readFileSync(
      path.join(resourcesDir, "neetcode-150-app.js"),
      "utf-8",
    );

    expect(html).toContain('class="sidebar-backdrop"');
    expect(html).toContain('aria-label="Close navigation"');
    expect(app).toContain('aria-controls="side"');
    expect(styles).toContain("width:min(340px,calc(100vw - 1rem))");
    expect(styles).toContain(".sidebar-backdrop.open");
    expect(app).toContain("if(e.key==='Escape'&&menuOpen)");
    expect(app).toContain("sidebar.setAttribute('aria-modal','true')");
    expect(app).toContain("e.shiftKey&&document.activeElement===first");
  });
});
