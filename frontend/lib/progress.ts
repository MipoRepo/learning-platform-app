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

// Palauttaa yhden moduulin oppitunnit niiden order-kentän mukaisessa
// järjestyksessä. Samaa järjestystä käyttävät sivupalkki ja navigaatio.
export function getOrderedModuleLessons(
    module: ModuleInfo,
): LessonReference[] {
    return [...module.lessons].sort((a, b) => a.order - b.order);
}

// Palauttaa kaikki oppitunnit moduuli- ja oppituntijärjestyksessä.
export function getOrderedLessons(
    course: CourseManifest,
): LessonReference[] {
    return getOrderedModules(course).flatMap((module) =>
        getOrderedModuleLessons(module),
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

// Etsii moduulin, johon annettu oppitunti kuuluu. Sivupalkki ja
// moduulivälilehdet käyttävät tätä aktiivisen moduulin tunnistamiseen.
export function getModuleForLesson(
    course: CourseManifest,
    lessonId: string,
): ModuleInfo | null {
    return (
        getOrderedModules(course).find((module) =>
            module.lessons.some((lesson) => lesson.lesson_id === lessonId),
        ) ?? null
    );
}

// Palauttaa edellisen ja seuraavan oppitunnin kurssin kokonaisjärjestyksessä.
// Kurssin rajoilla puuttuva suunta on null.
export function getAdjacentLessons(
    course: CourseManifest,
    lessonId: string,
): {
    previous: LessonReference | null;
    next: LessonReference | null;
} {
    const lessons = getOrderedLessons(course);
    const index = lessons.findIndex((lesson) => lesson.lesson_id === lessonId);

    if (index === -1) {
        return { previous: null, next: null };
    }

    return {
        previous: lessons[index - 1] ?? null,
        next: lessons[index + 1] ?? null,
    };
}

// Laskee yhden moduulin suoritettujen oppituntien määrän ja prosentin.
// Kurssin kokonaisprosentti tulee edelleen backendistä; tämä on vain
// sivupalkin moduulikohtainen yhteenveto.
export function getModuleCompletion(
    module: ModuleInfo,
    completedLessons: string[],
): { completed: number; total: number; percentage: number } {
    const lessons = getOrderedModuleLessons(module);
    const total = lessons.length;
    const completed = lessons.filter((lesson) =>
        completedLessons.includes(lesson.lesson_id),
    ).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { completed, total, percentage };
}
