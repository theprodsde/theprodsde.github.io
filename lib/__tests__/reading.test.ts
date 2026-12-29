import fs from "fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BlogPostPage from "@/app/blog/[slug]/page";
import BlogCard from "@/components/BlogCard";
import BlogFilter from "@/components/BlogFilter";
import { getAllPosts, getDirectPosts } from "@/lib/posts";
import type { BlogPost } from "@/types";

vi.mock("fs", () => ({ default: { existsSync: () => true, readFileSync: vi.fn() } }));
vi.mock("@/lib/posts", () => ({ getAllPosts: vi.fn(), getDirectPosts: vi.fn() }));

const post: BlogPost = {
  slug: "reading-test", title: "Reading test", excerpt: "An article.",
  date: "2026-12-01", tags: [], source: "direct", url: "/blog/reading-test",
};

describe("article reading", () => {
  beforeEach(() => {
    vi.mocked(getAllPosts).mockResolvedValue([post]);
    vi.mocked(getDirectPosts).mockReturnValue([post]);
  });

  it("provides unique section anchors and excludes code examples from navigation", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue("## Plan\n\nFirst.\n\n### Plan\n\nSecond.\n\n## Plan 2\n\nThird.\n\n```text\n## Example only\n```\n");
    const html = renderToStaticMarkup(await BlogPostPage({ params: Promise.resolve({ slug: post.slug }) }));
    const contents = html.match(/<nav aria-label="On this page"[\s\S]*?<\/nav>/)?.[0];

    expect(contents).toContain('href="#section-plan"');
    expect(contents).toContain('href="#section-plan-2"');
    expect(contents).toContain('href="#section-plan-2-2"');
    expect(contents).not.toContain("Example only");
    expect(html).toContain('<h2 id="section-plan" tabindex="-1">');
  });

  it.each(["An article without sections.", "## One section\n\nA short article."])("omits unnecessary section navigation for %s", async (content) => {
    vi.mocked(fs.readFileSync).mockReturnValue(content);
    const html = renderToStaticMarkup(await BlogPostPage({ params: Promise.resolve({ slug: post.slug }) }));
    expect(html).not.toContain('aria-label="On this page"');
  });

  it("removes only a leading imported reading-time label from the preview", () => {
    const html = renderToStaticMarkup(createElement(BlogCard, {
      post: { ...post, source: "devto", readingTime: 11, excerpt: "12–15 min read Most teams need 12 minutes to review." }, variant: "row",
    }));
    expect(html).not.toContain("12–15 min read");
    expect(html).toContain("11 min read");
    expect(html).toContain("Most teams need 12 minutes to review.");
  });

  it("keeps genuine listing thumbnails without eagerly loading the whole archive", () => {
    const html = renderToStaticMarkup(createElement(BlogCard, {
      post: { ...post, thumbnail: "/assets/example.png" }, variant: "list",
    }));
    expect(html).toContain('src="/assets/example.png"');
    expect(html).toContain('loading="lazy"');
  });

  it("keeps original preview text when there is no separate reading-time value", () => {
    const html = renderToStaticMarkup(createElement(BlogCard, {
      post: { ...post, source: "medium", excerpt: "12 min read A useful article." }, variant: "list",
    }));
    expect(html).toContain("12 min read A useful article.");
  });

  it("renders an honest empty archive with labelled discovery controls", () => {
    const html = renderToStaticMarkup(createElement(BlogFilter, { posts: [] }));
    expect(html).toContain("No articles are available right now.");
    expect(html).toContain("0 articles found");
    expect(html).toContain("Search articles");
  });
});
