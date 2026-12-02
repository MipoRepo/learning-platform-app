import { expect, test } from "@playwright/test";

// TC-01: kurssikirjasto latautuu ja renderöi backendistä löytyvän kurssin.
test("TC-01: kurssikirjasto näyttää kurssin", async ({ page }) => {
    await page.goto("/");

    await expect(
        page.getByRole("heading", { name: "Kurssikirjasto", level: 1 }),
    ).toBeVisible();

    await expect(
        page.getByRole("link", { name: /Fast English/i }),
    ).toBeVisible();
});
