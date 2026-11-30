// Käyttöliittymän käännökset. Kurssin opetuskieli on eri asia:
// se kulkee URL-parametrina ?lang=fi|en ja tulee backendistä.

import type { Language } from "./types";

// Käyttöliittymän kielen tallennusavain selaimen localStorage-muistissa.
export const UI_LANGUAGE_STORAGE_KEY = "ui-language";

// Suomenkieliset tekstit toimivat samalla käännösavainten määritelmänä.
const fi = {
    appName: "Oppimisalusta",
    courseLibrary: "Kurssikirjasto",
    courseLibraryDescription:
        "Selaa kursseja ja jatka siitä, mihin jäit. Kurssit avautuvat omille sivuilleen.",
    courseEyebrow: "Kurssi",
    modulesHeading: "Moduulit",
    noLessons: "Kurssilla ei ole vielä oppitunteja.",
    completedSuffix: "suoritettu",
    startCourse: "Aloita kurssi",
    courseNotFoundTitle: "Kurssia ei löytynyt",
    courseNotFoundText:
        "Tarkista kurssin osoite tai palaa kurssikirjastoon.",
    notFoundTitle: "Sivua ei löytynyt",
    notFoundText: "Tarkista osoite tai palaa kurssikirjastoon.",
    backToCourseLibrary: "Takaisin kurssikirjastoon",
    backToCourse: "Takaisin kurssille",
    breadcrumbLabel: "Murupolku",
    courseLanguageLabel: "Kurssin opetuskieli",
    lessonsHeading: "Oppitunnit",
    moduleProgress: "Moduulin edistyminen",
    previousLesson: "Edellinen",
    nextLesson: "Seuraava",
    lessonNotFoundTitle: "Oppituntia ei löytynyt",
    lessonNotFoundText:
        "Tarkista kurssin tai oppitunnin osoite tai palaa kurssikirjastoon.",
    completionError:
        "Suoritusmerkinnän päivitys epäonnistui. Yritä uudelleen.",
    languageFallbackNotice:
        "Tältä oppitunnilta puuttui valittu kieliversio, joten sisältö näytetään oletuskielellä.",
    unknownBlockNotice: "Tuntematon sisältölohko",
    lessonCompleted: "Suoritettu",
    lessonNotCompleted: "Ei suoritettu",
    mainNavigation: "Päänavigaatio",
    openMenu: "Avaa valikko",
    closeMenu: "Sulje valikko",
    skipToContent: "Siirry sisältöön",
    language: "Kieli",
    switchToFinnish: "Vaihda suomeksi",
    switchToEnglish: "Vaihda englanniksi",
    toggleTheme: "Vaihda vaalea tai tumma teema",
    noCoursesTitle: "Ei kursseja vielä",
    noCoursesText:
        "Kurssisisältöä ei löytynyt. Lisää kursseja backendin content-modules-kansioon.",
    errorTitle: "Kurssien lataus epäonnistui",
    errorText:
        "Tarkista, että backend on käynnissä ja yritä uudelleen.",
    errorRetry: "Yritä uudelleen",
    progressLabel: "Edistyminen",
    progressLoading: "Ladataan edistymistä...",
    progressUnavailable: "Edistyminen ei saatavilla",
    languagesLabel: "Kielet",
    estimatedDuration: "Arvioitu kesto",
    openCourse: "Avaa kurssi",
    markCompleted: "Merkitse suoritetuksi",
    markIncomplete: "Poista suoritusmerkintä",
    continueLearning: "Jatka opiskelua",
    loading: "Ladataan...",
} as const;

// Englanninkieliset tekstit. Tyyppi varmistaa, että jokainen suomenkielinen
// avain löytyy myös englanniksi.
export type TranslationKey = keyof typeof fi;

const en: Record<TranslationKey, string> = {
    appName: "Learning Platform",
    courseLibrary: "Course Library",
    courseLibraryDescription:
        "Browse courses and pick up where you left off. Each course opens on its own page.",
    courseEyebrow: "Course",
    modulesHeading: "Modules",
    noLessons: "This course has no lessons yet.",
    completedSuffix: "completed",
    startCourse: "Start course",
    courseNotFoundTitle: "Course not found",
    courseNotFoundText:
        "Check the course address or return to the course library.",
    notFoundTitle: "Page not found",
    notFoundText: "Check the address or return to the course library.",
    backToCourseLibrary: "Back to course library",
    backToCourse: "Back to course",
    breadcrumbLabel: "Breadcrumb",
    courseLanguageLabel: "Course language",
    lessonsHeading: "Lessons",
    moduleProgress: "Module progress",
    previousLesson: "Previous",
    nextLesson: "Next",
    lessonNotFoundTitle: "Lesson not found",
    lessonNotFoundText:
        "Check the course or lesson address or return to the course library.",
    completionError: "Failed to update completion. Please try again.",
    languageFallbackNotice:
        "This lesson did not have the selected language version, so the content is shown in the default language.",
    unknownBlockNotice: "Unknown content block",
    lessonCompleted: "Completed",
    lessonNotCompleted: "Not completed",
    mainNavigation: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skipToContent: "Skip to content",
    language: "Language",
    switchToFinnish: "Switch to Finnish",
    switchToEnglish: "Switch to English",
    toggleTheme: "Switch between light and dark theme",
    noCoursesTitle: "No courses yet",
    noCoursesText:
        "No course content was found. Add courses to the backend's content-modules directory.",
    errorTitle: "Failed to load courses",
    errorText: "Check that the backend is running and try again.",
    errorRetry: "Try again",
    progressLabel: "Progress",
    progressLoading: "Loading progress...",
    progressUnavailable: "Progress unavailable",
    languagesLabel: "Languages",
    estimatedDuration: "Estimated duration",
    openCourse: "Open course",
    markCompleted: "Mark as completed",
    markIncomplete: "Remove completion",
    continueLearning: "Continue learning",
    loading: "Loading...",
};

export const translations = { fi, en };

// Palauttaa yksittäisen käännöksen valitulla kielellä.
export function translate(language: Language, key: TranslationKey): string {
    return translations[language][key];
}
