import { expect, test } from "@playwright/test";

// E2E-08: olematon kurssi ohjaa kurssikohtaiseen 404-näkymään.
test("E2E-08: olematon kurssi näyttää 404-sivun", async ({ page }) => {
    await page.goto("/courses/olematon-kurssi");

    await expect(
        page.getByRole("heading", { name: "Kurssia ei löytynyt", level: 1 }),
    ).toBeVisible();
    await expect(
        page.getByRole("link", { name: "Takaisin kurssikirjastoon" }),
    ).toBeVisible();
});

// E2E-09: olematon oppitunti ohjaa oppituntikohtaiseen 404-näkymään.
test("E2E-09: olematon oppitunti näyttää 404-sivun", async ({ page }) => {
    await page.goto(
        "/courses/fast-english-b1-c2/lessons/99-99",
    );

    await expect(
        page.getByRole("heading", {
            name: "Oppituntia ei löytynyt",
            level: 1,
        }),
    ).toBeVisible();
});
