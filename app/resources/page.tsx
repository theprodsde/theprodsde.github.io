import type { Metadata } from "next";
import { RESOURCE_GROUPS, type LearningResource } from "@/lib/resources";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Learning Resources | Guides, Presentations, and Notebooks",
  description:
    "Browse and download TheProdSDE learning resources for AI, machine learning, software engineering, system design, and coding interviews.",
  pathname: "/resources",
});

export const revalidate = false;

function ResourceCards({
  resources,
  headingLevel,
}: {
  resources: LearningResource[];
  headingLevel: 3 | 4;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h4";

  return (
    <div className="card-grid">
      {resources.map((resource) => (
        <article
          key={resource.href}
          className="rounded-xl border border-border bg-surface p-5 flex flex-col hover:border-lime/40 transition-colors"
        >
          <div className="mb-3">
            <span className="tag">{resource.format}</span>
          </div>
          <Heading className="font-display font-bold text-lg text-text-primary mb-2">
            {resource.title}
          </Heading>
          <p className="text-sm text-text-muted mb-5 flex-1">
            {resource.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {resource.readLabel && (
              <a
                href={resource.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg border border-lime/30 bg-lime/5 px-3 py-2 text-sm font-medium text-lime hover:bg-lime/10 transition-colors"
              >
                {resource.readLabel}
              </a>
            )}
            <a
              href={resource.href}
              download
              className="inline-flex items-center rounded-lg bg-lime px-3 py-2 text-sm font-semibold text-ink hover:bg-lime/90 transition-colors"
            >
              {resource.format === "Jupyter Notebook"
                ? "Download notebook"
                : "Download"}
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <header className="mb-8 sm:mb-10">
        <p className="text-xs font-mono text-lime uppercase tracking-widest mb-3">
          TheProdSDE library
        </p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-text-primary mb-3">
          Learning Resources
        </h1>
        <p className="text-text-muted text-base sm:text-lg max-w-3xl">
          Browse practical guides, presentations, and notebooks by topic. PDFs
          and text guides can be opened in your browser; presentations and
          notebooks are available to download for compatible apps.
        </p>
      </header>

      <nav aria-label="Resource topics" className="flex flex-wrap gap-2 mb-10">
        {RESOURCE_GROUPS.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="rounded-full border border-border px-3 py-1.5 text-sm text-text-muted hover:border-lime/50 hover:text-lime transition-colors"
          >
            {group.title}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {RESOURCE_GROUPS.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-heading`}
            className="scroll-mt-24"
          >
            <div className="mb-5">
              <h2
                id={`${group.id}-heading`}
                className="font-display font-bold text-2xl sm:text-3xl text-text-primary mb-2"
              >
                {group.title}
              </h2>
              <p className="text-sm text-text-muted">{group.description}</p>
              {group.sourceCredit && (
                <p className="mt-2 text-sm text-text-muted">
                  Problem list created by{" "}
                  <a
                    href={group.sourceCredit.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lime underline underline-offset-4 hover:text-lime-hover"
                  >
                    {group.sourceCredit.name}
                  </a>
                  .
                </p>
              )}
            </div>

            <ResourceCards resources={group.resources} headingLevel={3} />

            {group.collections?.map((collection) => (
              <section
                key={collection.id}
                id={collection.id}
                aria-labelledby={`${collection.id}-heading`}
                className="mt-10 scroll-mt-24"
              >
                <div className="mb-5">
                  <h3
                    id={`${collection.id}-heading`}
                    className="font-display font-bold text-xl sm:text-2xl text-text-primary mb-2"
                  >
                    {collection.title}
                  </h3>
                  <p className="text-sm text-text-muted">
                    {collection.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={collection.overview.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-lg border border-lime/30 bg-lime/5 px-3 py-2 text-sm font-medium text-lime hover:bg-lime/10 transition-colors"
                    >
                      {collection.overview.readLabel ?? "Read overview"}
                    </a>
                    <a
                      href={collection.overview.href}
                      download
                      className="inline-flex items-center rounded-lg bg-lime px-3 py-2 text-sm font-semibold text-ink hover:bg-lime/90 transition-colors"
                    >
                      Download roadmap
                    </a>
                  </div>
                </div>
                <ResourceCards
                  resources={collection.resources}
                  headingLevel={4}
                />
              </section>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
