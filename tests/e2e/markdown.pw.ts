import { expect, test } from "@playwright/test";

for (const route of ["/blog/build-portfolio-with-ai-github-pages/", "/projects/agent-memory-sdk/"]) {
  test(`renders readable diagrams and semantic tables: ${route}`, async ({ page }) => {
    await page.goto(route);
    const diagrams = page.locator("figure[data-mermaid]");
    await expect(diagrams.first()).toBeVisible();
    await expect(page.locator('figure[data-mermaid]:not([data-state="ready"])')).toHaveCount(0);
    expect(await diagrams.count()).toBeGreaterThan(0);
    await expect(page.getByRole("table").first()).toBeVisible();
    expect(await page.locator('th[scope="col"]').count()).toBeGreaterThan(0);

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const diagram = diagrams.first().locator("svg");
      await expect(diagram).toHaveAttribute("role", "img");
      await expect(diagram).toHaveAccessibleName(/.+/);
      expect(await diagram.evaluate((svg) => svg.getBoundingClientRect().width)).toBeGreaterThan(300);
      const scrollRegion = diagrams.first().getByRole("region");
      await scrollRegion.focus();
      await expect(scrollRegion).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    }
  });
}

test("keeps a visible source and error when one diagram is invalid", async ({ page }) => {
  await page.route("**/blog/build-portfolio-with-ai-github-pages/", async (route) => {
    const response = await route.fetch();
    // Keep the Flight text frame's byte length unchanged while injecting invalid syntax.
    await route.fulfill({ response, body: (await response.text()).replaceAll("flowchart TB", "invalid TYPE") });
  });
  await page.goto("/blog/build-portfolio-with-ai-github-pages/");
  const failed = page.locator('figure[data-mermaid][data-state="error"]').first();
  await expect(failed.getByRole("status")).toContainText("Could not render diagram");
  await expect(failed.locator("details")).toHaveAttribute("open", "");
  await expect(failed.locator("code")).toContainText("invalid TYPE");
  await expect(page.locator('figure[data-state="ready"] svg').first()).toBeVisible();
});

test("exports tables and diagram source without requiring JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3002/blog/build-portfolio-with-ai-github-pages/");
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.locator("figure[data-mermaid] code").first()).toContainText("flowchart");
  await context.close();
});
