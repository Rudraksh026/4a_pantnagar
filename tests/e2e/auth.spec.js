import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should show login link on homepage", async ({ page }) => {
    await expect(page.locator("text=Login")).toBeVisible();
  });

  test("should navigate to login page", async ({ page }) => {
    await page.click("text=Login");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("text=Sign In")).toBeVisible();
  });

  test("should show validation errors for invalid login", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', "invalid-email");
    await page.fill('input[type="password"]', "short");
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Invalid email")).toBeVisible();
  });
});

test.describe("Registration Flow", () => {
  test("should allow alumni registration", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator("text=Register")).toBeVisible();

    await page.fill('input[name="name"]', "Test User");
    await page.fill('input[name="email"]', `test${Date.now()}@example.com`);
    await page.fill('input[name="password"]', "password123");
    await page.fill('input[name="phone"]', "+1234567890");
    await page.fill('input[name="batch"]', "2020");
    await page.fill('input[name="branch"]', "Computer Science");

    await page.click('button[type="submit"]');
    await expect(page.locator("text=Registration received")).toBeVisible();
  });
});

test.describe("Admin Approval Flow", () => {
  test.use({ storageState: "tests/fixtures/admin-auth.json" });

  test("should show pending users in admin panel", async ({ page }) => {
    await page.goto("/admin/alumni");
    await expect(page.locator("text=Members")).toBeVisible();
  });
});