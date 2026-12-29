"use client";

import { useEffect, useId, useRef } from "react";

export default function MarkdownContent({ html }: { html: string }) {
  const root = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    const figures = root.current?.querySelectorAll<HTMLElement>("figure[data-mermaid]");
    if (!figures?.length) return;
    let cancelled = false;
    const renderer = import("mermaid").then(({ createMermaid }) => {
      const mermaid = createMermaid();
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        imageLabels: false,
        theme: "base",
        fontFamily: "Arial, sans-serif",
        fontSize: 16,
        themeVariables: {
          darkMode: true,
          background: "#10141d",
          primaryColor: "#1e293b",
          primaryTextColor: "#f0f2f7",
          primaryBorderColor: "#c8f04b",
          secondaryColor: "#182327",
          tertiaryColor: "#151923",
          textColor: "#f0f2f7",
          lineColor: "#a8b3c7",
          clusterBkg: "#151923",
          clusterBorder: "#667085",
          edgeLabelBackground: "#10141d",
        },
      });
      return mermaid;
    });

    void (async () => {
      for (const [index, figure] of Array.from(figures).entries()) {
        if (cancelled) return;
        const status = figure.querySelector('[role="status"]')!;
        const details = figure.querySelector("details")!;
        figure.dataset.state = "loading";
        status.textContent = "Rendering diagram...";
        try {
          const mermaid = await renderer;
          if (cancelled) return;
          const source = figure.querySelector("code")!.textContent ?? "";
          const result = await mermaid.render(`diagram-${id}-${index}`, source);
          if (cancelled) return;
          const canvas = figure.querySelector<HTMLElement>(".mermaid-canvas")!;
          canvas.innerHTML = result.svg;
          const svg = canvas.querySelector("svg")!;
          svg.setAttribute("role", "img");
          if (!svg.hasAttribute("aria-label") && !svg.hasAttribute("aria-labelledby")) {
            svg.setAttribute("aria-label", `Diagram ${index + 1}. Text alternative in Diagram source.`);
          }
          svg.style.width = `${result.width}px`;
          details.open = false;
          status.textContent = "Diagram. Scroll sideways if needed, or open the source below.";
          figure.dataset.state = "ready";
        } catch (error) {
          if (cancelled) return;
          details.open = true;
          status.textContent = `Could not render diagram: ${error instanceof Error ? error.message : "Unknown rendering error"}. Source is shown below.`;
          figure.dataset.state = "error";
        }
      }
    })();

    return () => { cancelled = true; };
  }, [html, id]);

  return <div ref={root} dangerouslySetInnerHTML={{ __html: html }} />;
}
