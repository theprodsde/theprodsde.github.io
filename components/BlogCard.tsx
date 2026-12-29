import Link from "next/link";
import type { BlogPost } from "@/types";

const sourceBadge = {
  medium: { label: "Medium", cls: "source-badge-medium" },
  devto: { label: "Dev.to", cls: "source-badge-devto" },
  direct: { label: "Direct", cls: "source-badge-direct" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogCard({ post, variant = "card" }: { post: BlogPost; variant?: "card" | "lead" | "row" | "list" }) {
  const badge = sourceBadge[post.source];
  const isExternal = post.source !== "direct";
  const excerpt = isExternal && post.readingTime
    ? post.excerpt.replace(/^\s*\d+(?:\s*[-\u2013\u2014]\s*\d+)?\s+min(?:ute)?s?\s+read\b[\s:|\u00b7\u2013\u2014-]*/i, "")
    : post.excerpt;

  if (variant !== "card") {
    return (
      <Link
        href={post.url}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="group flex flex-col items-start no-underline"
      >
        {variant !== "row" && post.thumbnail && (
          <div className={`w-full aspect-video overflow-hidden mb-6 ${variant === "list" ? "max-w-sm" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.thumbnail} alt={post.title} loading={variant === "list" ? "lazy" : undefined} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted mb-3">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.readingTime ? <span>{post.readingTime} min read</span> : null}
          {isExternal && <span>{badge.label}</span>}
        </div>
        <h3 className={`font-display font-semibold text-text-primary leading-tight tracking-tight group-hover:text-lime transition-colors ${variant === "lead" ? "text-2xl sm:text-3xl lg:text-4xl max-w-[22ch]" : variant === "list" ? "text-xl sm:text-2xl max-w-prose" : "text-lg sm:text-xl"}`}>
          {post.title}
        </h3>
        <p className={`text-text-muted leading-relaxed mt-4 max-w-prose ${variant === "lead" ? "text-base sm:text-lg" : "text-sm line-clamp-3"}`}>
          {excerpt}
        </p>
        {variant === "list" && post.tags.length > 0 && (
          <p className="mt-4 text-xs text-text-muted">{post.tags.slice(0, 3).join(" / ")}</p>
        )}
        <span className={`text-sm text-lime underline underline-offset-4 decoration-lime/40 group-hover:decoration-lime ${variant === "lead" ? "mt-6" : "mt-4"}`}>
          Read article
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={post.url}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="card group flex flex-col gap-3 no-underline"
    >
      {post.thumbnail && (
        <div className="w-full aspect-video rounded-lg overflow-hidden bg-surface border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.thumbnail}
            alt={post.title}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className={badge.cls}>{badge.label}</span>
        {post.readingTime && (
          <span className="text-xs text-text-muted">{post.readingTime} min read</span>
        )}
      </div>

      <h3 className="font-display font-semibold text-text-primary text-base leading-snug group-hover:text-lime transition-colors">
        {post.title}
      </h3>

      <p className="text-sm text-text-muted leading-relaxed line-clamp-3 flex-1">
        {excerpt}
      </p>

      <div className="flex items-center justify-between mt-auto pt-2">
        <span className="text-xs text-text-muted">{formatDate(post.date)}</span>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
