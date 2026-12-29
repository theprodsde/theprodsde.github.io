import axe from "axe-core";
import { expect, test } from "@playwright/test";

test("leads with writing and supports keyboard navigation from the hero", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const headings = await main.getByRole("heading", { level: 2 }).allTextContents();
  expect(headings[0]).toBe("Latest Writing");
  const writing = main.getByRole("link", { name: "Read the writing", exact: true });
  await writing.focus();
  await page.keyboard.press("Tab");
  await expect(main.getByRole("link", { name: "Explore projects", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(main.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(main.getByRole("link", { name: "More info" }).first()).toBeVisible();
  await expect(main.locator(".card")).toHaveCount(0);
  await page.goBack();
  await page.getByRole("link", { name: "Read the writing", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await expect(main.getByRole("article").first()).toBeVisible();
  await expect(main.locator(".card")).toHaveCount(0);
});

test("gives the lead article stronger hierarchy and stacks stories on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const stories = page.getByRole("region", { name: "Latest Writing" }).getByRole("article");
  await expect(stories).toHaveCount(3);
  const leadTitle = stories.first().getByRole("heading");
  const supportingTitle = stories.nth(1).getByRole("heading");
  const leadSize = await leadTitle.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  const supportingSize = await supportingTitle.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(leadSize).toBeGreaterThan(supportingSize);
  const lead = await stories.first().boundingBox();
  const supporting = await stories.nth(1).boundingBox();
  if (!lead || !supporting) throw new Error("Article layout was not measurable.");
  expect(supporting.x).toBeGreaterThan(lead.x + lead.width);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileLead = await stories.first().boundingBox();
  const mobileSupporting = await stories.nth(1).boundingBox();
  if (!mobileLead || !mobileSupporting) throw new Error("Mobile article layout was not measurable.");
  expect(mobileSupporting.y).toBeGreaterThanOrEqual(mobileLead.y + mobileLead.height);
  await expect(page.getByRole("main").locator(".card")).toHaveCount(0);
});

test("keeps the homepage responsive and donations in the footer", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `overflow at ${width}px`).toBeLessThanOrEqual(dimensions.width);
  }
  await expect(page.getByRole("main").getByRole("link", { name: /Buy Me a Coffee|PayPal/ })).toHaveCount(0);
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Buy Me a Coffee" })).toHaveCount(1);
});

test("keeps desktop and mobile navigation focused on publication sections", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: /Buy me a coffee|PayPal/i })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await header.getByRole("button", { name: "Toggle menu" }).click();
  await expect(header.getByRole("link", { name: /Buy me a coffee|PayPal/i })).toHaveCount(0);
  await header.getByRole("link", { name: "Resources", exact: true }).click();
  await expect(page).toHaveURL(/\/resources\/?$/);
  await expect(header.getByRole("navigation")).not.toBeVisible();
});

test("has no automated accessibility violations in the refreshed homepage content", async ({ page }) => {
  await page.goto("/");
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async () => {
    if (!window.axe) throw new Error("axe-core was not loaded.");
    const result = await window.axe.run("main", {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
    return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
  });
  expect(violations).toEqual([]);
});
