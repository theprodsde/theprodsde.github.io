"use client";

import { useState } from "react";
import BlogCard from "@/components/BlogCard";
import type { BlogPost, BlogSource } from "@/types";

const sources: { label: string; value: BlogSource | "all" }[] = [
  { label: "All sources", value: "all" },
  { label: "Medium", value: "medium" },
  { label: "Dev.to", value: "devto" },
  { label: "On this site", value: "direct" },
];

export default function BlogFilter({ posts }: { posts: BlogPost[] }) {
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const topics = [...new Set(posts.flatMap((post) => post.tags))].sort((a, b) => a.localeCompare(b));
  const search = query.trim().toLowerCase();
  const filtered = posts.filter((post) =>
    (active === "all" || post.source === active) &&
    (!topic || post.tags.includes(topic)) &&
    (!search || [post.title, post.excerpt, ...post.tags].join(" ").toLowerCase().includes(search))
  );
  const hasFilters = query !== "" || topic !== "" || active !== "all";

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] border-y border-border py-6">
        <label className="block min-w-0 text-sm text-text-muted">
          Search articles
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, topic, or keyword"
            className="mt-2 w-full min-w-0 rounded-md border border-border bg-ink px-3 py-2.5 text-text-primary placeholder:text-text-muted"
          />
        </label>
        <div className="min-w-0 text-sm text-text-muted">
          <label htmlFor="writing-topic" className="block">Topic</label>
          <select id="writing-topic" value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-2 w-full rounded-md border border-border bg-ink px-3 py-2.5 text-text-primary">
            <option value="">All topics</option>
            {topics.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </div>
        <div className="min-w-0 text-sm text-text-muted">
          <label htmlFor="writing-source" className="block">Source</label>
          <select
            id="writing-source"
            value={active}
            onChange={(event) => setActive(event.target.value)}
            className="mt-2 w-full rounded-md border border-border bg-ink px-3 py-2.5 text-text-primary"
          >
            {sources.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
        <p role="status" aria-live="polite" aria-atomic="true" className="text-text-muted">
          {filtered.length} {filtered.length === 1 ? "article" : "articles"} found
        </p>
        {hasFilters && (
          <button onClick={() => { setQuery(""); setTopic(""); setActive("all"); }} className="text-lime underline underline-offset-4 py-2">
            Clear filters
          </button>
        )}
      </div>
      <section aria-labelledby="article-results">
        <h2 id="article-results" className="sr-only">Articles</h2>
        {filtered.length === 0 ? (
          <p className="py-10 text-text-muted text-sm">
            {posts.length === 0 ? "No articles are available right now." : "No articles match these filters."}
          </p>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((post) => (
              <article key={post.slug} aria-label={post.title} className="py-8 first:pt-3">
                <BlogCard post={post} variant="list" />
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
