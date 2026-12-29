import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getProjects, getRepoReadme } from "@/lib/github";
import { mdToHtml } from "@/lib/text";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";
import MarkdownContent from "@/components/MarkdownContent";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} | Open-Source Project`,
    description: project.idea,
    pathname: `/projects/${project.slug}`,
  });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug);

  if (!project) notFound();

  const readme = await getRepoReadme(project.name);
  const canonicalUrl = absoluteUrl(`/projects/${project.slug}`);
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.idea,
    codeRepository: project.githubUrl,
    url: canonicalUrl,
    ...(project.language ? { programmingLanguage: project.language } : {}),
    dateModified: project.updatedAt,
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Projects", item: absoluteUrl("/projects") },
      { "@type": "ListItem", position: 3, name: project.name, item: canonicalUrl },
    ],
  };

  return (
    <div className="container-prose py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([projectJsonLd, breadcrumbJsonLd]) }} />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-text-muted mb-10">
        <Link href="/" className="hover:text-lime transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-lime transition-colors">
          Projects
        </Link>
        <span>/</span>
        <span className="text-text-primary break-words min-w-0">{project.name}</span>
      </nav>

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-text-muted font-mono mb-3">
          <span>Updated {formatDate(project.updatedAt)}</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
            {project.stars}
          </span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-text-primary mb-4 leading-tight break-words">
          {project.name}
        </h1>

        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.language && (
            <span className="tag font-mono">{project.language}</span>
          )}
          {project.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Idea */}
      <section className="mb-8">
        <h2 className="font-display font-bold text-sm text-lime uppercase tracking-widest mb-3">
          The Idea
        </h2>
        <p className="text-text-primary text-lg leading-relaxed">{project.idea}</p>
      </section>

      {/* Why — only render if there's content */}
      {project.why && (
        <section className="mb-10 p-6 bg-surface border border-border rounded-xl">
          <h2 className="font-display font-bold text-sm text-lime uppercase tracking-widest mb-3">
            Why It Was Built
          </h2>
          <p className="text-text-muted leading-relaxed whitespace-pre-wrap">{project.why}</p>
        </section>
      )}

      {/* Description if different from idea */}
      {project.description && project.description !== project.idea && (
        <section className="mb-10">
          <h2 className="font-display font-bold text-sm text-text-muted uppercase tracking-widest mb-3">
            Overview
          </h2>
          <p className="text-text-muted leading-relaxed">{project.description}</p>
        </section>
      )}

      {/* README */}
      {readme && (
        <section className="mb-10">
          <h2 className="font-display font-bold text-sm text-lime uppercase tracking-widest mb-5">
            README
          </h2>
          <article
            className="prose prose-invert prose-base max-w-none break-words
              prose-headings:font-display prose-headings:font-bold
              prose-a:text-lime prose-a:underline prose-a:underline-offset-4
              prose-code:font-mono prose-pre:bg-surface prose-pre:border prose-pre:border-border
              border border-border rounded-xl p-6 sm:p-8"
          >
            <MarkdownContent html={mdToHtml(readme, project.githubUrl)} />
          </article>
        </section>
      )}

      {/* CTA */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-lime"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          View on GitHub
        </Link>

        {project.docsUrl && (
          <Link
            href={project.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            View Docs
          </Link>
        )}

        <Link href="/projects" className="btn-ghost">
          ← All Projects
        </Link>

        <Link href="/" className="btn-ghost">
          ↩ Home
        </Link>
      </div>
    </div>
  );
}
