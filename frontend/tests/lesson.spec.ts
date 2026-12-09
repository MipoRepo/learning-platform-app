import { expect, test } from "@playwright/test";

import { resetLessonProgress } from "./support/progress";

const COURSE_ID = "fast-english-b1-c2";
const LESSON_ID = "01-01";

// TC-04: suomenkielinen oppitunti sisältää otsikon, taulukot ja keskeisen sisällön.
test("TC-04: oppitunnin lohkot renderöityvät", async ({ page }) => {
    await page.goto(
        "/courses/fast-english-b1-c2/lessons/01-01",
    );

    // Sisältöalue on div#main-content, ei main-elementti.
    const content = page.locator("#main-content");

    await expect(
        content.getByRole("heading", { level: 1 }),
    ).toBeVisible();
    await expect(content.getByRole("table").first()).toBeVisible();
    await expect(content.getByText("Perusjärjestys")).toBeVisible();
});

// TC-05: suoritusmerkintä päivittyy ja säilyy sivun päivityksen jälkeen.
test.beforeEach(async ({ request }) => {
    await resetLessonProgress(request, COURSE_ID, LESSON_ID);
});

test.afterEach(async ({ request }) => {
    await resetLessonProgress(request, COURSE_ID, LESSON_ID);
});

test("TC-05: suoritusmerkintä säilyy päivityksen jälkeen", async ({
    page,
}) => {
    await page.goto("/courses/fast-english-b1-c2/lessons/01-01");

    const markButton = page.getByRole("button", {
        name: "Merkitse suoritetuksi",
    });
    await expect(markButton).toBeVisible();
    await markButton.click();

    // Optimistinen päivitys vaihtaa painikkeen tekstin.
    await expect(
        page.getByRole("button", { name: "Poista suoritusmerkintä" }),
    ).toBeVisible();

    // Päivityksen jälkeen tila tulee backendistä, ei Reactin muistista.
    await page.reload();
    await expect(
        page.getByRole("button", { name: "Poista suoritusmerkintä" }),
    ).toBeVisible();
});