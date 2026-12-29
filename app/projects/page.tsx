import type { Metadata } from "next";
import { getProjects } from "@/lib/github";
import ProjectCard from "@/components/ProjectCard";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects | Open-Source Software",
  description:
    "Open-source tools, experiments, and software projects built and maintained by Karan Gehlod.",
  pathname: "/projects",
});

export const revalidate = false;

export default async function ProjectsPage() {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mb-8 sm:mb-10">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-text-primary mb-3">
          Projects
        </h1>
        <p className="text-text-muted text-base sm:text-lg">
          Personal open-source work — tools, experiments, and builds.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 text-text-muted text-sm">
          Projects loading from GitHub — check back soon.
        </div>
      ) : (
        <>
          {featured.length > 0 && (
            <div className="mb-10 sm:mb-12">
              <h2 className="font-display font-semibold text-lg text-text-primary mb-6">
                Featured
              </h2>
              <div className="divide-y divide-border">
                {featured.map((p) => (
                  <ProjectCard key={p.slug} project={p} editorial showMetadata />
                ))}
              </div>
            </div>
          )}

          {rest.length > 0 && (
            <div>
              {featured.length > 0 && (
                <h2 className="font-display font-semibold text-lg text-text-primary mb-6">
                  All Projects
                </h2>
              )}
              <div className="divide-y divide-border">
                {rest.map((p) => (
                  <ProjectCard key={p.slug} project={p} editorial showMetadata />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
