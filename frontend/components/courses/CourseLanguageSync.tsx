"use client";

// CourseLanguageSync palauttaa käyttäjän aiemmin valitseman kurssikielen
// silloin, kun URL:ssa ei ole ?lang=-parametria. Palvelin ei voi lukea
// localStorage-muistia, joten tämä tapahtuu vasta hydraation jälkeen.
// Käyttäjä voi nähdä hetken oletuskielisen sisällön ennen siirtymää.
//
// Jos URL:ssa on kelvollinen ?lang=-parametri, se tallennetaan muistiin.
// Tuntematon tai kurssilta puuttuva kieli jätetään oletuskieleen.

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
    getStoredCourseLanguage,
    setStoredCourseLanguage,
} from "@/lib/courseLanguage";
import type { Language } from "@/lib/types";

type CourseLanguageSyncProps = {
    courseId: string;
    availableLanguages: Language[];
    currentLanguage: Language;
    requestedLanguage?: string;
};

export function CourseLanguageSync({
    courseId,
    availableLanguages,
    currentLanguage,
    requestedLanguage,
}: CourseLanguageSyncProps) {
    const router = useRouter();
    const pathname = usePathname();
    const handled = useRef(false);

    useEffect(() => {
        // Ajetaan vain kerran komponentin elinkaaren aikana. Näin
        // StrictMode ei tee turhaa toista siirtymää kehityksessä.
        if (handled.current) {
            return;
        }

        handled.current = true;

        // URL:n kelvollinen kieli on ensisijainen ja se tallennetaan.
        if (requestedLanguage && requestedLanguage === currentLanguage) {
            setStoredCourseLanguage(courseId, currentLanguage);
            return;
        }

        // Tuntematon tai kurssilta puuttuva kieli ei ylikirjoita muistia.
        if (requestedLanguage) {
            return;
        }

        const stored = getStoredCourseLanguage(courseId);

        if (
            stored &&
            availableLanguages.includes(stored) &&
            stored !== currentLanguage
        ) {
            router.replace(`${pathname}?lang=${stored}`, { scroll: false });
        }
    }, [
        availableLanguages,
        courseId,
        currentLanguage,
        pathname,
        requestedLanguage,
        router,
    ]);

    return null;
}
