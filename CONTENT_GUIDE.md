# Content Guide

## Add a direct blog post

Create `content/blog/your-slug.mdx`:

```
---
title: "Your Post Title"
date: "2026-08-21"
tags: ["tag1", "tag2"]
excerpt: "One sentence preview shown on listing cards."
---

## Your heading

Content here in Markdown.
```

Posts appear at `/blog/your-slug`.

The homepage leads with the three latest articles, followed by up to three
featured projects. The newest article gets the lead position; the next two are
compact supporting stories. A single article uses the available reading width,
and an empty feed links to resources. Dates and external sources remain visible;
topic labels stay on the blog listing. Only supplied article thumbnails are used.
Featured projects use divided rows rather than a second card grid.
The hero links to writing, projects, and email; social and
support links remain secondary, with donations in the footer. Full contribution
activity stays on `/oss`, linked from the homepage alongside the resource library.

The compact "Start here" links are curated by slug in `app/page.tsx`: currently
`engineering-from-first-principles` and `our-benchmark-reported-perfect-recall`.
They use the published titles and only appear when those posts are available.

The Writing page searches titles, excerpts, and tags without leaving the page.
Topic and source filters combine with the search; "Clear filters" restores the
full list. Articles and projects use divided editorial rows. Supplied article
thumbnails remain supported; project imagery is deferred until real assets are
available. Imported reading-time prefixes are removed from previews when a
separate reading-time value is already displayed; source content is unchanged.

Direct articles with multiple second- or third-level headings get a collapsible
"On this page" navigation. Heading links use unique `section-` anchors; headings
inside code examples are excluded. Navigation includes a skip link, mobile menu
state and Escape-to-close support, and respects reduced-motion preferences.

### Tables and diagrams

Direct articles and project READMEs use GitHub-flavored Markdown. Tables have
scoped column headers and a keyboard-focusable horizontal scroll region:

```markdown
| Action | Meaning |
| --- | --- |
| **restore** | Inject saved context |
| **verify** | Validate before reuse |
```

Use a fenced `mermaid` block for diagrams. Add `accTitle` and `accDescr` to give
readers a meaningful text alternative:

```mermaid
flowchart LR
    accTitle: Request lifecycle
    accDescr: A request is checked against memory before the response is returned.
    Request --> Memory --> Response
```

Diagrams render in the browser only where needed. Wide diagrams keep their
label size and scroll horizontally; focus the diagram and use the arrow keys.
The "Diagram source" disclosure remains available. Without JavaScript, or if
rendering fails, the source stays visible; errors are displayed rather than
leaving a blank diagram. Tables and ordinary article content render statically.
HTML is sanitized and Mermaid uses strict security mode. Raw scripts, unsafe
URLs, and executable MDX/JSX are not supported.

---

## Register a GitHub project

Create `content/projects/repo-name.json` (must match the exact GitHub repo name):

```json
{
  "idea": "One-line description of the concept.",
  "why": "Why you built it — the problem, the motivation, the context.",
  "tags": ["rust", "cli"],
  "featured": true,
  "hideFromSite": false
}
```

- `featured: true` → shown on the homepage strip and at the top of the Projects page
- Homepage project rows show `idea` and, when provided, `why` instead of stars
  and technology tags. Describe the real problem and motivation; do not invent
  results or metrics. The Projects listing retains its existing metadata.
- `hideFromSite: true` → hidden everywhere
- Repos with no JSON file are excluded by default

---

## Add a paper / publication

Create `content/papers/your-slug.md`:

```
---
title: "Paper Title"
date: "2026-01-01"
venue: "Conference or Journal Name"
url: "https://link-to-paper.com"
abstract: "Short abstract shown on the card."
tags: ["distributed systems", "databases"]
---
```

---

## Swap in your logo

Drop `logo.svg` into `public/assets/`. Update `components/Nav.tsx` and `components/Footer.tsx` to use `<Image src="/assets/logo.svg" .../>` instead of the text wordmark.

---

## GitHub Actions secrets

For higher GitHub API rate limits (500/hr instead of 60/hr), add a GitHub Personal Access Token to your repo secrets:
- **Name**: `GH_PAT`
- **Value**: A fine-grained PAT with `public_repositories` read-only scope
