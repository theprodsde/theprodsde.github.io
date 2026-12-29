import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { getAllPosts } from "@/lib/posts";
import { getProjects } from "@/lib/github";

vi.mock("@/lib/posts", () => ({ getAllPosts: vi.fn() }));
vi.mock("@/lib/github", () => ({ getProjects: vi.fn() }));

describe("publication homepage", () => {
  beforeEach(() => {
    vi.mocked(getAllPosts).mockResolvedValue([{
      slug: "system-decisions", title: "System decisions", excerpt: "Practical trade-offs.",
      date: "2026-12-01", tags: [], source: "direct", url: "/blog/system-decisions",
    }]);
    vi.mocked(getProjects).mockResolvedValue([{
      name: "Example tool", slug: "example-tool", description: "A tool.",
      idea: "Make engineering decisions explicit.", why: "Teams need repeatable evaluations.",
      tags: ["python"], featured: true, githubUrl: "https://github.com/example/tool",
      stars: 42, updatedAt: "2026-12-01",
    }]);
  });

  it("prioritizes writing and keeps primary navigation separate from social links", async () => {
    const html = renderToStaticMarkup(await Home());
    const hero = html.slice(0, html.indexOf("</section>"));

    expect(hero).toMatch(/href="\/blog"[^>]*>Read the writing</);
    expect(hero).toMatch(/href="\/projects"[^>]*>Explore projects</);
    expect(hero).toContain('href="mailto:theprodsde@gmail.com"');
    expect(hero).not.toContain("<blockquote");
    expect(html.indexOf("Latest Writing")).toBeLessThan(html.indexOf("Featured Projects"));
    expect(html.indexOf("<blockquote")).toBeGreaterThan(html.indexOf("Featured Projects"));
    expect(html).not.toContain("buymeacoffee.com");
    expect(html).not.toContain("paypal.me");
  });

  it("shows project context without a competing activity dashboard", async () => {
    const html = renderToStaticMarkup(await Home());

    expect(html).toContain("Teams need repeatable evaluations.");
    expect(html).not.toContain("git log --oneline");
    expect(html).not.toContain("PRs merged");
    expect(html).toContain('href="/oss"');
  });

  it("keeps navigation and an honest empty state when feeds have no content", async () => {
    vi.mocked(getAllPosts).mockResolvedValue([]);
    vi.mocked(getProjects).mockResolvedValue([]);
    const html = renderToStaticMarkup(await Home());

    expect(html).toContain("No articles are available right now.");
    expect(html).toContain('href="/resources"');
    expect(html).toContain('href="/blog"');
    expect(html).not.toContain("Featured Projects");
    expect(html).not.toContain("Start here");
  });

  it("links approved starting points using published titles and URLs", async () => {
    const posts = await getAllPosts();
    vi.mocked(getAllPosts).mockResolvedValue([...posts, {
      slug: "engineering-from-first-principles", title: "Published introduction",
      excerpt: "An introduction.", date: "2026-08-21", tags: [], source: "direct",
      url: "/blog/engineering-from-first-principles",
    }]);

    const html = renderToStaticMarkup(await Home());
    const recommendations = html.match(/<aside\b[\s\S]*?<\/aside>/)?.[0];
    expect(recommendations).toContain("Start here");
    expect(recommendations).toContain("Published introduction");
    expect(recommendations).toContain('href="/blog/engineering-from-first-principles"');
    expect(recommendations).not.toContain("our-benchmark-reported-perfect-recall");
  });

  it("presents a single dated article without an invented image", async () => {
    const html = renderToStaticMarkup(await Home());

    expect(html.match(/<article /g)).toHaveLength(1);
    expect(html).toContain('aria-label="System decisions"');
    expect(html).toContain('dateTime="2026-12-01"');
    expect(html).not.toContain("<img");
  });

  it("keeps the latest three article destinations and external link protections", async () => {
    vi.mocked(getAllPosts).mockResolvedValue([
      { slug: "first", title: "First story", excerpt: "First summary", date: "2026-12-03", tags: ["hidden-tag"], source: "direct", url: "/blog/first" },
      { slug: "second", title: "Second story", excerpt: "Second summary", date: "2026-12-02", tags: [], source: "medium", url: "https://medium.com/@example/second" },
      { slug: "third", title: "Third story", excerpt: "Third summary", date: "2026-12-01", tags: [], source: "devto", url: "https://dev.to/example/third" },
      { slug: "fourth", title: "Fourth story", excerpt: "Fourth summary", date: "2026-11-30", tags: [], source: "direct", url: "/blog/fourth" },
    ]);
    const html = renderToStaticMarkup(await Home());

    expect(html.match(/<article /g)).toHaveLength(3);
    expect(html).toContain('href="/blog/first"');
    expect(html).toContain('href="https://medium.com/@example/second"');
    expect(html).toContain('href="https://dev.to/example/third"');
    const storyLinks = html.match(/<article\b[\s\S]*?<\/article>/g)?.map((article) => article.match(/<a\b[^>]*>/)?.[0]);
    expect(storyLinks?.[0]).not.toContain('target="_blank"');
    for (const link of storyLinks?.slice(1) ?? []) {
      expect(link).toContain('target="_blank"');
      expect(link).toContain('rel="noopener noreferrer"');
    }
    expect(html.indexOf('aria-label="First story"')).toBeLessThan(html.indexOf('aria-label="Second story"'));
    expect(html.indexOf('aria-label="Second story"')).toBeLessThan(html.indexOf('aria-label="Third story"'));
    expect(html).not.toContain("Fourth story");
    expect(html).not.toContain("hidden-tag");
  });
});
