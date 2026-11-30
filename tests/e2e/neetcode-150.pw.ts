import axe from "axe-core";
import { expect, test, type Page } from "@playwright/test";

const progressStorageKey = "theprodsde-neetcode150-progress-v1";
const guideUrl = "/resources/neetcode-150/NeetCode150_Interactive.html";
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

declare global {
  interface Window {
    axe?: typeof axe;
  }
}

async function solveTwoSumQuiz(page: Page) {
  await page.getByRole("searchbox", { name: "Search problems and techniques" }).fill("Two Sum");
  await page.getByRole("button", { name: "3 Two Sum", exact: true }).click();
  await page.getByRole("button", { name: "7 Quiz", exact: true }).click();

  const options = page.locator("[data-opt]");
  for (let index = 0; index < await options.count(); index += 1) {
    await options.nth(index).click();
    const feedback = (await page.locator("#fb").textContent())?.trim() ?? "";
    if (feedback.startsWith("Correct!")) return;
    await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "0");
  }

  throw new Error("The quiz did not expose a correct answer.");
}

async function expectNoAccessibilityViolations(page: Page, state: string) {
  const axeIsLoaded = await page.evaluate(
    () => typeof window.axe !== "undefined",
  );
  if (!axeIsLoaded) await page.addScriptTag({ content: axe.source });

  const violations = await page.evaluate(async (tags) => {
    if (!window.axe) throw new Error("axe-core was not loaded in the browser.");
    const { violations: findings } = await window.axe.run(document, {
      runOnly: { type: "tag", values: tags },
    });
    return findings.map((finding) => ({
      id: finding.id,
      impact: finding.impact,
      targets: finding.nodes.map((node) => node.target),
    }));
  }, axeTags);

  expect(violations, `axe violations in ${state}`).toEqual([]);
}

test("filters search results and opens the selected problem", async ({ page }) => {
  await page.goto(guideUrl);
  await page.getByRole("searchbox", { name: "Search problems and techniques" }).fill("Two Sum");

  await expect(page.getByRole("button", { name: "3 Two Sum", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "11 Two Sum II - Input Array Is Sorted" })).toBeVisible();
  await page.getByRole("button", { name: "3 Two Sum", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Two Sum", exact: true })).toBeVisible();
});

test("keeps the static guide overview visible alongside the interactive app", async ({ page }) => {
  await page.goto(guideUrl);

  await expect(
    page.getByRole("heading", { name: "NeetCode 150 Interactive Python Study Guide" }),
  ).toBeVisible();
  await expect(page.getByText("available lessons", { exact: false })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /NeetCode 150, explained like you're 10/i }),
  ).toBeVisible();
});

test("keeps the guide free of horizontal overflow across supported widths", async ({ page }) => {
  await page.goto(guideUrl);

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scrollWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(
      dimensions.clientWidth,
    );
  }

  await expect(page.locator("[data-prob]")).toHaveCount(150);
});

test("supports keyboard and pointer dismissal for the mobile study drawer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guideUrl);

  const menuToggle = page.getByRole("button", { name: "Open study navigation" });
  const sidebar = page.locator("#side");
  await menuToggle.click();
  await expect(sidebar).toHaveAttribute("role", "dialog");
  await expect(sidebar.locator(".sidebar-close")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sidebar).toHaveAttribute("role", "complementary");
  await expect(menuToggle).toBeFocused();

  await menuToggle.click();
  await page.locator(".sidebar-backdrop").click({ position: { x: 380, y: 100 } });
  await expect(sidebar).toHaveAttribute("role", "complementary");

  await menuToggle.click();
  await page.getByRole("searchbox", { name: "Search problems and techniques" }).fill("Two Sum");
  await page.getByRole("button", { name: "3 Two Sum", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Two Sum", exact: true })).toBeFocused();
});

test("persists successful quiz progress and supports a cancelable reset", async ({ page }) => {
  await page.goto(guideUrl);
  await solveTwoSumQuiz(page);
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "1");
  await expect(page.locator("#progtxt")).toHaveText("1 / 150 quizzes solved");
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), progressStorageKey))
    .toBe("[3]");

  await page.reload();
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "1");

  const resetButton = page.getByRole("button", { name: "Reset progress", exact: true });
  page.once("dialog", (dialog) => dialog.dismiss());
  await resetButton.click();
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "1");

  page.once("dialog", (dialog) => dialog.accept());
  await resetButton.click();
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.locator("#progtxt")).toHaveText("0 / 150 quizzes solved");
  await expect(page.evaluate((key) => localStorage.getItem(key), progressStorageKey)).resolves.toBeNull();
});

test("preserves malformed saved progress until the user resets it", async ({ page }) => {
  const malformedProgress = "{not-json";
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: progressStorageKey, value: malformedProgress },
  );
  await page.goto(guideUrl);

  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.locator("#progress-note")).toContainText("could not be loaded");
  await solveTwoSumQuiz(page);
  await expect(page.evaluate((key) => localStorage.getItem(key), progressStorageKey)).resolves.toBe(
    malformedProgress,
  );

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset progress", exact: true }).click();
  await expect(page.evaluate((key) => localStorage.getItem(key), progressStorageKey)).resolves.toBeNull();
});

test("keeps quiz progress usable when browser storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Storage access denied", "SecurityError");
      },
    });
  });
  await page.goto(guideUrl);

  await expect(page.locator("#progress-note")).toContainText("unavailable");
  await solveTwoSumQuiz(page);
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "1");
  await expect(page.locator("#progress-note")).toContainText("only in this session");
});

test("keeps quiz progress in-session when browser storage writes fail", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        return {
          getItem: () => null,
          setItem() {
            throw new DOMException("Storage quota exceeded", "QuotaExceededError");
          },
        };
      },
    });
  });
  await page.goto(guideUrl);

  await solveTwoSumQuiz(page);
  await expect(page.locator("#progress")).toHaveAttribute("aria-valuenow", "1");
  await expect(page.locator("#progress-note")).toContainText("only in this session");
});

test("honors reduced-motion preferences for the mobile drawer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(guideUrl);
  await page.getByRole("button", { name: "Open study navigation" }).click();

  const durationInSeconds = await page.locator("#side").evaluate((element) => {
    const duration = getComputedStyle(element).transitionDuration.split(",")[0].trim();
    const value = Number.parseFloat(duration);
    return duration.endsWith("ms") ? value / 1000 : value;
  });
  expect(durationInSeconds).toBeLessThanOrEqual(0.00001);
});

test("has no axe violations on the home, quiz, and mobile drawer views", async ({ page }) => {
  await page.goto(guideUrl);
  await expectNoAccessibilityViolations(page, "home");

  await solveTwoSumQuiz(page);
  await expectNoAccessibilityViolations(page, "quiz");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open study navigation" }).click();
  await expectNoAccessibilityViolations(page, "mobile drawer");
});
