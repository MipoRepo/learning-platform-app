// Kurssin järjestykseen ja seuraavan oppitunnin valintaan liittyvät
// apufunktiot. Nämä ovat puhtaita funktioita, joten niitä on helppo
// testata myöhemmin myös automaattisesti.

import type {
    CourseManifest,
    CourseProgress,
    Language,
    LessonReference,
    ModuleInfo,
} from "./types";

// Tarkistaa, että arvo on tuettu kielikoodi.
function isLanguage(value: string): value is Language {
    return value === "fi" || value === "en";
}

// Palauttaa moduulit niiden order-kentän mukaisessa järjestyksessä.
export function getOrderedModules(course: CourseManifest): ModuleInfo[] {
    return [...course.modules].sort((a, b) => a.order - b.order);
}

// Palauttaa kaikki oppitunnit moduuli- ja oppituntijärjestyksessä.
export function getOrderedLessons(
    course: CourseManifest,
): LessonReference[] {
    return getOrderedModules(course).flatMap((module) =>
        [...module.lessons].sort((a, b) => a.order - b.order),
    );
}

// Ratkaisee kurssin opetuskielen. URL-parametri voittaa, jos se on tuettu
// ja kurssilta löytyy kyseinen kieliversio. Muuten käytetään oletuskieltä.
export function resolveCourseLanguage(
    course: CourseManifest,
    requested?: string,
): Language {
    if (
        requested &&
        isLanguage(requested) &&
        course.available_languages.includes(requested)
    ) {
        return requested;
    }

    return course.default_language;
}

// Valitsee oppitunnin, johon "Jatka opiskelua" -painike vie.
// Järjestys: viimeksi käsitelty, ensimmäinen kesken oleva, kurssin alku.
export function resolveNextLesson(
    course: CourseManifest,
    progress: CourseProgress,
): LessonReference | null {
    const lessons = getOrderedLessons(course);

    if (lessons.length === 0) {
        return null;
    }

    if (progress.last_accessed_lesson) {
        const lastAccessed = lessons.find(
            (lesson) => lesson.lesson_id === progress.last_accessed_lesson,
        );

        if (lastAccessed) {
            return lastAccessed;
        }
    }

    const firstIncomplete = lessons.find(
        (lesson) => !progress.completed_lessons.includes(lesson.lesson_id),
    );

    return firstIncomplete ?? lessons[0];
}
