import { expect, test } from "@playwright/test";

// TC-02: kurssikortin klikkaus avaa kurssin etusivun ja moduulit.
test("TC-02: kurssin etusivu näyttää moduulit", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: /Fast English/i }).click();

    await expect(page).toHaveURL(/\/courses\/fast-english-b1-c2$/);
    await expect(
        page.getByRole("heading", { name: "Moduulit" }),
    ).toBeVisible();
    await expect(
        page.getByRole("heading", { name: /Lauseen perusrakenteet/ }),
    ).toBeVisible();
});

// TC-03: moduulivälilehti ja sivupalkki kuljettavat oikeaan oppituntiin.
test("TC-03: moduulivälilehti avaa oppitunnin", async ({ page }) => {
    await page.goto("/courses/fast-english-b1-c2");

    // Kurssin etusivulla oppitunti avataan moduulilistan linkistä.
    await page.getByRole("link", { name: /Sanajärjestys/i }).click();
    await expect(page).toHaveURL(/\/lessons\/01-01/);

    // Oppituntisivulla moduulivälilehti on linkki ja merkitty aktiiviseksi.
    // Tarkennetaan navigaatioon, koska murupolussa on samanniminen linkki.
    const moduleTab = page
        .getByRole("navigation", { name: "Moduulit" })
        .getByRole("link", { name: /Lauseen perusrakenteet/ });
    await expect(moduleTab).toBeVisible();
    await expect(moduleTab).toHaveAttribute("aria-current", "page");

    // Sivupalkin oppituntilinkki on näkyvissä.
    await expect(
        page.getByRole("link", { name: /Sanajärjestys/i }).first(),
    ).toBeVisible();
});
