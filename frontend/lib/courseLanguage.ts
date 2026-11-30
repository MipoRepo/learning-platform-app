// Kurssin opetuskielen tallennus selaimen localStorage-muistiin.
// URL-parametri ?lang= on ensisijainen totuuden lähde, mutta viimeksi
// valittu kieli muistetaan kurssikohtaisesti. Näin käyttäjän ei tarvitse
// valita kieltä uudelleen joka kerralla.

import type { Language } from "./types";

// Jokaisella kurssilla on oma avaimensa, jotta eri kurssien kielivalinnat
// eivät sekoitu keskenään.
export const COURSE_LANGUAGE_STORAGE_PREFIX = "course-language:";

function storageKey(courseId: string): string {
    return `${COURSE_LANGUAGE_STORAGE_PREFIX}${courseId}`;
}

// Lukee tallennetun kurssikielen. Palauttaa null, jos arvoa ei ole tai
// se ei ole tuettu kielikoodi. Funktiota kutsutaan vain selaimessa.
export function getStoredCourseLanguage(
    courseId: string,
): Language | null {
    if (typeof window === "undefined") {
        return null;
    }

    try {
        const stored = window.localStorage.getItem(storageKey(courseId));

        if (stored === "fi" || stored === "en") {
            return stored;
        }
    } catch {
        // localStorage voi olla estetty esimerkiksi yksityisessä tilassa.
    }

    return null;
}

// Tallentaa kurssikielen. Tallennusvirhe ei saa rikkoa kielivalintaa,
// joten virhe ohitetaan turvallisesti.
export function setStoredCourseLanguage(
    courseId: string,
    language: Language,
): void {
    if (typeof window === "undefined") {
        return;
    }

    try {
        window.localStorage.setItem(storageKey(courseId), language);
    } catch {
        // Tallennus epäonnistui, mutta URL-parametri toimii edelleen.
    }
}
