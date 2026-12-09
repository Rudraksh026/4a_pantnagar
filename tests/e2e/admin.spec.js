import { test, expect } from "@playwright/test";

test.describe("Admin Panel", () => {
  test.use({ storageState: "tests/fixtures/admin-auth.json" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/admin");
  });

  test("should show admin dashboard", async ({ page }) => {
    await expect(page.locator("text=Dashboard")).toBeVisible();
  });

  test("should navigate to all admin sections", async ({ page }) => {
    const sections = [
      { href: "/admin/alumni", text: "Members" },
      { href: "/admin/news", text: "News" },
      { href: "/admin/events", text: "Events" },
      { href: "/admin/gallery", text: "Gallery" },
      { href: "/admin/videos", text: "Videos" },
      { href: "/admin/leadership", text: "Leadership" },
      { href: "/admin/resources", text: "Resources" },
      { href: "/admin/featured-alumni", text: "Featured Alumni" },
      { href: "/admin/pages", text: "Pages" },
      { href: "/admin/statistics", text: "Statistics" },
      { href: "/admin/settings", text: "Settings" },
    ];

    for (const section of sections) {
      await page.goto(section.href);
      await expect(page.locator(`text=${section.text}`).first()).toBeVisible();
    }
  });

  test("should create and publish news article", async ({ page }) => {
    await page.goto("/admin/news/new");
    await page.fill('input[name="title"]', "Test News Article");
    await page.fill('input[name="slug"]', `test-news-${Date.now()}`);
    await page.fill('textarea[name="summary"]', "This is a test summary");
    await page.check('input[name="isPublished"]');
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Created")).toBeVisible();
  });

  test("should create and publish event", async ({ page }) => {
    await page.goto("/admin/events/new");
    await page.fill('input[name="title"]', "Test Event");
    await page.fill('input[name="slug"]', `test-event-${Date.now()}`);
    await page.fill('input[name="startDate"]', "2025-12-31T10:00");
    await page.check('input[name="isPublished"]');
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Created")).toBeVisible();
  });
});