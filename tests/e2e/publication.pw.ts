import axe from "axe-core";
import { expect, test } from "@playwright/test";

test("combines search, topics and sources with a recoverable empty state", async ({ page }) => {
  await page.goto("/blog/");
  const main = page.getByRole("main");
  await main.getByRole("searchbox", { name: "Search articles" }).fill("  NOBODY  ");
  await main.getByLabel("Topic", { exact: true }).selectOption("production");
  await main.getByLabel("Source", { exact: true }).selectOption("direct");
  await expect(main.getByRole("article")).toHaveCount(1);
  await expect(main.getByRole("article")).toContainText("What Nobody Teaches You After You Learn to Code");
  await expect(main.getByRole("status")).toHaveText("1 article found");
  await main.getByLabel("Source", { exact: true }).selectOption("medium");
  await expect(main.getByRole("article")).toHaveCount(0);
  await expect(main.getByText("No articles match these filters.")).toBeVisible();
  await main.getByRole("button", { name: "Clear filters" }).click();
  await expect(main.getByRole("searchbox")).toHaveValue("");
  await expect(main.getByLabel("Topic", { exact: true })).toHaveValue("");
  await expect(main.getByLabel("Source", { exact: true })).toHaveValue("all");
  await expect(main.getByRole("article").first()).toBeVisible();
  await expect(main.locator(".card")).toHaveCount(0);
});

test("supports skip navigation, menu disclosure and Escape focus recovery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/blog/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const toggle = page.getByRole("button", { name: "Toggle menu" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const writing = page.getByRole("banner").getByRole("link", { name: "Writing", exact: true }).last();
  await expect(writing).toHaveAttribute("aria-current", "page");
  await writing.focus();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("opens an approved starting point and navigates its real sections", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const startingPoints = page.getByRole("complementary", { name: "Start here" });
  await expect(startingPoints.getByRole("link")).toHaveCount(2);
  await startingPoints.getByRole("link", { name: "What Nobody Teaches You After You Learn to Code" }).click();
  await expect(page).toHaveURL(/\/blog\/engineering-from-first-principles\/?$/);
  await page.getByText("On this page", { exact: true }).click();
  const contents = page.getByRole("navigation", { name: "On this page" });
  await contents.getByRole("link", { name: "Why TheProdSDE exists" }).click();
  await expect(page).toHaveURL(/#section-why-theprodsde-exists$/);
  const heading = page.getByRole("heading", { name: "Why TheProdSDE exists" });
  await expect(heading).toBeInViewport();
  await expect(heading).toBeFocused();
  const headerBottom = await page.getByRole("banner").evaluate((element) => element.getBoundingClientRect().bottom);
  expect(await heading.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom);
});

test("respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  expect(await page.getByRole("link", { name: "Read the writing", exact: true }).evaluate((element) => getComputedStyle(element).transitionDuration)).toBe("0s");
});

test("keeps editorial pages responsive and their navigation accessible", async ({ page }) => {
  for (const route of ["/blog/", "/projects/", "/blog/engineering-from-first-principles/"]) {
    await page.goto(route);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${route} at ${width}px`).toBe(true);
    }
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => {
      if (!window.axe) throw new Error("axe-core was not loaded.");
      const result = await window.axe.run("main, header", {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    });
    expect(violations).toEqual([]);
  }
});
