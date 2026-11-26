import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDirectPosts } from "@/lib/posts";
import { mdToHtml } from "@/lib/text";

describe("NeetCode 150 learning resources", () => {
  it("publishes both resources at their public URLs", () => {
    const resourcesDir = path.join(
      process.cwd(),
      "public",
      "resources",
      "neetcode-150",
    );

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
    expect(html).toContain('alt="TheProdSDE logo"');
    expect(html).toContain(
      'href="https://neetcode.io/practice?list=neetcode150"',
    );
    expect(html).toContain("Problem list created by");
    expect(html).toContain("Not affiliated with NeetCode or LeetCode");
  });

  it("uses the blog theme palette, typography, and focus styling", () => {
    const interactivePath = path.join(
      process.cwd(),
      "public",
      "resources",
      "neetcode-150",
      "NeetCode150_Interactive.html",
    );
    const html = fs.readFileSync(interactivePath, "utf-8");

    expect(html).toContain('<meta name="theme-color" content="#08090D">');
    expect(html).toMatch(/--bg:\s*#08090D/);
    expect(html).toMatch(/--panel:\s*#111318/);
    expect(html).toMatch(/--accent:\s*#C8F04B/);
    expect(html).toContain("--font-inter");
    expect(html).toContain("--font-jetbrains");
    expect(html).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent\)/);
  });

  it("makes sidebar technique groups keyboard-toggleable", () => {
    const interactivePath = path.join(
      process.cwd(),
      "public",
      "resources",
      "neetcode-150",
      "NeetCode150_Interactive.html",
    );
    const html = fs.readFileSync(interactivePath, "utf-8");

    expect(html).toContain('class="navsec nav-toggle"');
    expect(html).toContain('aria-expanded="');
    expect(html).toContain('aria-controls="\'+groupId+\'"');
    expect(html).toContain("groupId='nav-group-'");
    expect(html).toContain('class="nav-group"');
    expect(html).toContain("data-cat-toggle");
    expect(html).toContain("collapsedCategories");
  });
});
