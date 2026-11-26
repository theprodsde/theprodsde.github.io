import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ResourcesPage from "@/app/resources/page";
import { getDirectPosts } from "@/lib/posts";
import { RESOURCE_GROUPS } from "@/lib/resources";
import { mdToHtml } from "@/lib/text";
import tailwindConfig from "../../tailwind.config";

describe("public resource library", () => {
  it("publishes every resource under a topic folder", () => {
    const files = [
      "ai-ml/Data_Science_Zero_to_Expert.pdf",
      "ai-ml/Full_Stack_AI_Playbook.pptx",
      "ai-ml/ML_Basic_to_Expert_Guide.md",
      "ai-ml/ML_Basic_to_Expert_Guide.pdf",
      "ai-ml/ML_Zero_to_Expert.pptx",
      "ai-ml/Production_RAG_Patterns.pptx",
      "ai-ml/notebooks/README.md",
      ...Array.from({ length: 13 }, (_, index) =>
        `ai-ml/notebooks/${String(index).padStart(2, "0")}_`,
      ),
      "software-engineering/Full_Stack_Guide.md",
      "software-engineering/Manual_Review_Checklist.pdf",
      "software-engineering/Python_FastAPI_Production_Interview_Guide.pdf",
      "software-engineering/Write_Code_Like_a_Pro.pptx",
      "system-design/HLD_System_Design_Interview_Guide.pdf",
      "system-design/Kafka_Interview_Guide.pdf",
      "system-design/LLD_Machine_Coding_Interview_Guide.pdf",
      "system-design/PostgreSQL_Interview_Guide.pdf",
      "neetcode-150/NeetCode150_Interactive.html",
      "neetcode-150/NeetCode150_Python.pptx",
    ];
    const resourcesDir = path.join(process.cwd(), "public", "resources");

    for (const file of files) {
      if (file.endsWith("_")) {
        const directory = path.join(resourcesDir, path.dirname(file));
        expect(
          fs.readdirSync(directory).some((name) => name.startsWith(path.basename(file))),
          `expected a notebook matching ${file}`,
        ).toBe(true);
      } else {
        expect(fs.existsSync(path.join(resourcesDir, file)), file).toBe(true);
      }
    }
  });

  it("adds the Resources tab and route", () => {
    const nav = fs.readFileSync(
      path.join(process.cwd(), "components", "Nav.tsx"),
      "utf-8",
    );

    expect(nav).toContain('{ href: "/resources", label: "Resources" }');
    expect(
      fs.existsSync(path.join(process.cwd(), "app", "resources", "page.tsx")),
    ).toBe(true);
  });

  it("keeps every catalog link unique and backed by a published file", () => {
    const resourcesDir = path.join(process.cwd(), "public", "resources");
    const resources = RESOURCE_GROUPS.flatMap((group) => [
      ...group.resources,
      ...(group.collections ?? []).flatMap((collection) => [
        collection.overview,
        ...collection.resources,
      ]),
    ]);
    const hrefs = resources.map((resource) => resource.href);

    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) {
      expect(href.startsWith("/resources/"), href).toBe(true);
      expect(
        fs.existsSync(path.join(resourcesDir, ...href.split("/").slice(2))),
        href,
      ).toBe(true);
    }
  });

  it("credits NeetCode for the problem list and links to its practice page", () => {
    const html = renderToStaticMarkup(ResourcesPage());

    expect(html).toContain("Problem list created by");
    expect(html).toContain(
      'href="https://neetcode.io/practice?list=neetcode150"',
    );
  });

  it("groups the ordered Jupyter notebooks into the ML Series collection", () => {
    const aiMl = RESOURCE_GROUPS.find((group) => group.id === "ai-ml");
    const series = aiMl?.collections?.find(
      (collection) => collection.title === "ML Series",
    );

    expect(aiMl?.resources.some((resource) => resource.format === "Jupyter Notebook")).toBe(false);
    expect(series?.resources).toHaveLength(13);
    expect(series?.resources[0]?.href).toContain("00_Roadmap_and_Setup.ipynb");
    expect(series?.resources[12]?.href).toContain("12_Expert_Checklist_and_Capstones.ipynb");
    expect(renderToStaticMarkup(ResourcesPage())).toContain('id="ml-series"');
  });

  it("publishes a blog overview that links into the ML Series resources", () => {
    const post = getDirectPosts().find(
      (candidate) => candidate.slug === "machine-learning-basic-to-expert",
    );

    expect(post).toBeDefined();
    if (!post?.content) {
      throw new Error("Expected the ML Series blog overview to contain content.");
    }

    const html = mdToHtml(post.content);
    expect(html).toContain('href="/resources/#ml-series"');
    expect(html).toContain(
      'href="/resources/ai-ml/ML_Basic_to_Expert_Guide.pdf"',
    );
    expect(html).toContain("Jupyter notebooks");
  });

  it("limits Tailwind Markdown scanning to blog source", () => {
    expect(tailwindConfig.content).toContain(
      "./content/blog/**/*.{md,mdx}",
    );
    expect(tailwindConfig.content).not.toContain(
      "./content/**/*.{md,mdx}",
    );
  });
});
