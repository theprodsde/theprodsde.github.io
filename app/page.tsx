import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { getProjects } from "@/lib/github";
import BlogCard from "@/components/BlogCard";
import ProjectCard from "@/components/ProjectCard";
import SocialLinks from "@/components/SocialLinks";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "TheProdSDE | Production Software Engineering",
  description:
    "Practical production engineering writing, open-source projects, and systems lessons by Karan Gehlod.",
});

export const revalidate = false;

export default async function Home() {
  const [allPosts, allProjects] = await Promise.all([
    getAllPosts(),
    getProjects(),
  ]);
  const latestPosts = allPosts.slice(0, 3);
  const [leadPost, ...supportingPosts] = latestPosts;
  const startingPosts = ["engineering-from-first-principles", "our-benchmark-reported-perfect-recall"].flatMap((slug) => {
    const post = allPosts.find((candidate) => candidate.slug === slug && candidate.source === "direct");
    return post ? [post] : [];
  });
  const featuredProjects = allProjects.filter((project) => project.featured).slice(0, 3);

  return (
    <div className="min-h-screen">
      <section className="border-b border-border">
        <div className="container-page py-10 sm:py-14 lg:py-16">
          <h1 className="font-display text-[clamp(1.5rem,7.5vw,4.5rem)] font-extrabold leading-none tracking-tight text-text-primary mb-6">
            The<span className="text-lime">Prod</span>SDE
          </h1>
          <p className="text-xl sm:text-2xl text-text-primary leading-snug max-w-2xl mb-4">
            Decisions, trade-offs, and lessons from production.
          </p>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl mb-7">
            Guides to building, evaluating, and maintaining software. Written by{" "}
            <Link
              href="https://karangehlod.github.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-primary hover:text-lime underline underline-offset-4 decoration-border"
            >
              Karan Gehlod
            </Link>
            .
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/blog" className="btn-lime">Read the writing</Link>
            <Link href="/projects" className="btn-ghost">Explore projects</Link>
            <Link href="mailto:theprodsde@gmail.com" className="text-sm text-text-muted hover:text-lime px-2 py-2">
              Get in touch
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="latest-writing" className="container-page section-gap">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
          <h2 id="latest-writing" className="font-display font-bold text-lg sm:text-xl text-text-primary">
            Latest Writing
          </h2>
          <Link href="/blog" className="text-sm text-text-muted hover:text-lime underline underline-offset-4 py-2">All posts</Link>
        </div>
        {leadPost ? (
          <div className={supportingPosts.length > 0 ? "grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12" : "max-w-3xl"}>
            <article aria-label={leadPost.title} className="min-w-0">
              <BlogCard post={leadPost} variant="lead" />
            </article>
            {supportingPosts.length > 0 && (
              <div className="min-w-0 border-t border-border pt-7 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0 divide-y divide-border">
                {supportingPosts.map((post) => (
                  <article key={post.slug} aria-label={post.title} className="py-7 first:pt-0 last:pb-0">
                    <BlogCard post={post} variant="row" />
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-text-muted leading-relaxed">
            No articles are available right now. Explore the{" "}
            <Link href="/resources" className="text-lime underline underline-offset-4">resource library</Link>
            {" "}for engineering guides and study material.
          </p>
        )}
        {startingPosts.length > 0 && (
          <aside aria-labelledby="start-here" className="mt-10 border-t border-border pt-6 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10">
            <h3 id="start-here" className="font-display font-semibold text-text-primary">Start here</h3>
            <ul className="space-y-3">
              {startingPosts.map((post) => (
                <li key={post.slug}>
                  <Link href={post.url} className="inline-block py-1 text-sm text-text-muted hover:text-lime underline underline-offset-4 decoration-border">{post.title}</Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </section>

      {featuredProjects.length > 0 && (
        <section aria-labelledby="featured-projects" className="container-page section-gap border-t border-border">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
            <h2 id="featured-projects" className="font-display font-bold text-lg sm:text-xl text-text-primary">
              Featured Projects
            </h2>
            <Link href="/projects" className="text-sm text-text-muted hover:text-lime underline underline-offset-4 py-2">All projects</Link>
          </div>
          <div className="divide-y divide-border">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} editorial />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="explore-more" className="container-page section-gap border-t border-border">
        <h2 id="explore-more" className="font-display font-bold text-lg sm:text-xl text-text-primary mb-6">
          Beyond the articles
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-12">
          <Link href="/resources" className="group no-underline py-2">
            <h3 className="font-display font-semibold text-text-primary group-hover:text-lime mb-3 underline underline-offset-4 decoration-border">Resource Library</h3>
            <p className="text-sm text-text-muted leading-relaxed">Study guides, notebooks, and practical references to put the ideas to work.</p>
          </Link>
          <Link href="/oss" className="group no-underline py-2">
            <h3 className="font-display font-semibold text-text-primary group-hover:text-lime mb-3 underline underline-offset-4 decoration-border">Open Source</h3>
            <p className="text-sm text-text-muted leading-relaxed">Explore merged contributions and recent commits behind the engineering work.</p>
          </Link>
        </div>
      </section>

      <section aria-labelledby="behind-publication" className="container-page section-gap border-t border-border">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
          <h2 id="behind-publication" className="font-display font-bold text-lg sm:text-xl text-text-primary mb-5">
            Behind TheProdSDE
          </h2>
          <div>
            <blockquote className="mb-6 max-w-2xl">
              <p className="text-xl sm:text-2xl text-text-primary leading-relaxed">
                &ldquo;You start as SDE, you stay SDE. Just the title changes.&rdquo;
              </p>
              <cite className="mt-3 block text-sm text-text-muted not-italic">— Karan Gehlod</cite>
            </blockquote>
            <p className="text-sm text-text-muted mb-3">Follow the writing elsewhere</p>
            <SocialLinks />
          </div>
        </div>
      </section>
    </div>
  );
}
