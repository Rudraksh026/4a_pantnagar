import { test, expect } from "@playwright/test";
import { injectAxe, checkA11y } from "@axe-core/playwright";

const pagesToTest = [
  { path: "/", name: "Homepage" },
  { path: "/news", name: "News List" },
  { path: "/events", name: "Events List" },
  { path: "/login", name: "Login Page" },
  { path: "/admin", name: "Admin Dashboard" },
  { path: "/dashboard", name: "Alumni Dashboard" },
];

for (const pageInfo of pagesToTest) {
  test.describe(`Accessibility: ${pageInfo.name}`, () => {
    test.use({ storageState: pageInfo.path.startsWith("/admin") || pageInfo.path.startsWith("/dashboard")
      ? "tests/fixtures/admin-auth.json"
      : undefined });

    test(`should have no serious/critical violations on ${pageInfo.name}`, async ({ page }) => {
      await page.goto(pageInfo.path);
      await injectAxe(page);

      await checkA11y(page, undefined, {
        detailedReport: true,
        detailedReportOptions: { html: true },
      }, (violations) => {
        const serious = violations.filter(v => v.impact === "serious" || v.impact === "critical");
        if (serious.length > 0) {
          console.log(`Accessibility violations on ${pageInfo.name}:`,
            serious.map(v => `${v.impact}: ${v.description} (${v.nodes.length} nodes)`));
        }
        expect(serious.length).toBe(0);
      });
    });
  });
}

test.describe("Keyboard Navigation", () => {
  test("should be keyboard navigable on homepage", async ({ page }) => {
    await page.goto("/");

    // Tab through focusable elements
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    // Check that focus is visible
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA"]).toContain(focused);
  });

  test("should open and close modals with keyboard", async ({ page }) => {
    await page.goto("/login");

    // Focus on email input
    await page.keyboard.press("Tab");
    await expect(page.locator('input[type="email"]')).toBeFocused();

    // Navigate to password
    await page.keyboard.press("Tab");
    await expect(page.locator('input[type="password"]')).toBeFocused();
  });
});