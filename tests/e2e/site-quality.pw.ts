import { readdirSync } from "node:fs";
import { resolve, sep } from "node:path";
import axe from "axe-core";
import { expect, test } from "@playwright/test";

const routes = readdirSync(resolve("out"), { recursive: true })
  .filter((file): file is string => typeof file === "string")
  .filter((file) => file.endsWith("index.html") || file.endsWith("NeetCode150_Interactive.html"))
  .map((file) => `/${file.split(sep).join("/").replace(/index\.html$/, "")}`);

for (const route of routes) {
  test(`full-page accessibility at desktop and mobile: ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('figure[data-mermaid]:not([data-state="ready"])')).toHaveCount(0);
    await page.addScriptTag({ content: axe.source });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${route} fits ${width}px`).toBe(true);
      const violations = await page.evaluate(async () => {
        if (!window.axe) throw new Error("axe-core was not loaded.");
        const results = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        });
        return results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
      });
      expect(violations, `${route} at ${width}px`).toEqual([]);
    }
  });
}

test("renders footer icons and prefetched navigation without browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("link", { name: "Read the writing", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Writing", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("retains metric-adjusted font fallbacks while web fonts load", async ({ page }) => {
  await page.goto("/projects/");
  const fonts = await page.evaluate(() => ({
    body: getComputedStyle(document.body).fontFamily,
    heading: getComputedStyle(document.querySelector("h1")!).fontFamily,
  }));
  expect(fonts.body).toContain("Inter Fallback");
  expect(fonts.heading).toContain("Syne Fallback");
});

for (const route of ["/projects/", "/projects/agent-memory-sdk/", "/blog/engineering-from-first-principles/"]) {
  test(`keeps mobile text in place when fonts arrive after first paint: ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    let releaseFonts!: () => void;
    const fontsHeld = new Promise<void>((resolve) => { releaseFonts = resolve; });
    let requestedFonts = 0;
    let completedFonts = 0;
    await page.route("**/*.woff2", async (request) => {
      requestedFonts++;
      const response = await request.fetch();
      await fontsHeld;
      await request.fulfill({ response });
      completedFonts++;
    });
    try {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0);
      const text = page.locator("main :is(h1, h3, .tag):not(article *)");
      const before = await text.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON()));
      expect(requestedFonts).toBeGreaterThan(0);
      releaseFonts();
      await expect.poll(() => completedFonts).toBe(requestedFonts);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      });
      expect(await text.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON()))).toEqual(before);
    } finally {
      releaseFonts();
    }
  });
}

test("serves actual route-prefetch payloads and preserves missing-resource errors", async ({ request }) => {
  for (const route of ["/blog/__next.blog.__PAGE__.txt", "/blog/engineering-from-first-principles/__next.blog.$d$slug.__PAGE__.txt"]) {
    const response = await request.get(route);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect(await response.text()).not.toContain("<!DOCTYPE html>");
    const head = await request.head(route);
    expect(head.status()).toBe(200);
    expect(await head.body()).toHaveLength(0);
  }
  expect((await request.get("/blog/__next.nonexistent.__PAGE__.txt")).status()).toBe(404);
  expect((await request.post("/blog/__next.blog.__PAGE__.txt")).status()).toBe(405);
  expect((await request.get("/%E0%A4%A")).status()).toBe(400);
  expect((await request.get("/..%5Cpackage.json")).status()).toBe(403);
});

test("keeps navigation, discovery and footer usable at 200% text zoom", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/blog/");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  await page.getByRole("searchbox").fill("Nobody");
  await expect(page.getByRole("status")).toContainText("found");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await expect(page.getByRole("banner").getByRole("link", { name: "Writing", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByRole("contentinfo").getByRole("link", { name: "Email", exact: true }).focus();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Email", exact: true })).toBeFocused();
});
