import { expect, test } from "@playwright/test";

// TC-06: käyttöliittymän kieli vaihtuu ja säilyy päivityksen jälkeen.
test("TC-06: käyttöliittymän kieli vaihtuu", async ({ page }) => {
    await page.goto("/");

    await page
        .getByRole("button", { name: "EN", exact: true })
        .click();

    await expect(
        page.getByRole("heading", { name: "Course Library", level: 1 }),
    ).toBeVisible();

    await page.reload();
    await expect(
        page.getByRole("heading", { name: "Course Library", level: 1 }),
    ).toBeVisible();
});

// TC-07: teema vaihtuu vastakkaiseksi ja valinta säilyy päivityksessä.
test("TC-07: teema vaihtuu ja säilyy", async ({ page }) => {
    await page.goto("/");

    const html = page.locator("html");
    const toggle = page.getByRole("button", {
        name: "Vaihda vaalea tai tumma teema",
    });

    // Lähtötila voi olla tumma, jos käyttöjärjestelmä pyytää sitä.
    const wasDark = await html.evaluate((element) =>
        element.classList.contains("dark"),
    );

    await toggle.click();

    await expect
        .poll(() =>
            html.evaluate((element) =>
                element.classList.contains("dark"),
            ),
        )
        .toBe(!wasDark);

    // Päivityksen jälkeen valinnan pitää säilyä localStorage-muistissa.
    await page.reload();
    await expect
        .poll(() =>
            html.evaluate((element) =>
                element.classList.contains("dark"),
            ),
        )
        .toBe(!wasDark);
});
