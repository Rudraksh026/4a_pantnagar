import { test, expect } from "@playwright/test";

test.describe("Public Pages", () => {
  test("should load homepage", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=4A Pantnagar")).toBeVisible();
  });

  test("should load news page", async ({ page }) => {
    await page.goto("/news");
    await expect(page.locator("text=News")).toBeVisible();
  });

  test("should load events page", async ({ page }) => {
    await page.goto("/events");
    await expect(page.locator("text=Events")).toBeVisible();
  });

  test("should load gallery page", async ({ page }) => {
    await page.goto("/gallery");
    await expect(page.locator("text=Gallery")).toBeVisible();
  });

  test("should load videos page", async ({ page }) => {
    await page.goto("/videos");
    await expect(page.locator("text=Videos")).toBeVisible();
  });

  test("should have working navigation", async ({ page }) => {
    await page.goto("/");
    const navLinks = page.locator("nav a, header a");
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe("Responsive Design", () => {
  const viewports = [
    { name: "Mobile", width: 375, height: 667 },
    { name: "Tablet", width: 768, height: 1024 },
    { name: "Desktop", width: 1280, height: 720 },
  ];

  for (const viewport of viewports) {
    test(`${viewport.name} - Homepage should not have horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");

      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 20); // Allow small tolerance
    });

    test(`${viewport.name} - News page should not have horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/news");

      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 20);
    });
  }
});