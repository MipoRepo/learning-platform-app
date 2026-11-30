"use client";

// Kurssin opetuskielen valitsin. Käyttöliittymän kielivalitsin on erillinen
// asia: tämä valitsin vaihtaa vain oppituntisisällön kieltä ?lang=-parametrilla.
// Valinta tallennetaan lisäksi localStorage-muistiin kurssikohtaisesti.

import { usePathname, useRouter } from "next/navigation";

import { useLanguage } from "@/contexts/LanguageProvider";
import { cn } from "@/lib/cn";
import { setStoredCourseLanguage } from "@/lib/courseLanguage";
import type { Language } from "@/lib/types";

type CourseLanguageSelectorProps = {
    courseId: string;
    languages: Language[];
    currentLanguage: Language;
};

export function CourseLanguageSelector({
    courseId,
    languages,
    currentLanguage,
}: CourseLanguageSelectorProps) {
    const { t } = useLanguage();
    const router = useRouter();
    const pathname = usePathname();

    // Jos kurssilta on vain yksi kieliversio, erillistä valitsinta ei
    // tarvita. Kurssin otsikkoalue näyttää kielimerkinnän joka tapauksessa.
    if (languages.length <= 1) {
        return null;
    }

    function handleSelect(language: Language) {
        // Tallennetaan valinta heti, jotta se säilyy myös sivun vaihdon yli.
        setStoredCourseLanguage(courseId, language);
        router.replace(`${pathname}?lang=${language}`, { scroll: false });
    }

    const buttonClass = (isActive: boolean) =>
        cn(
            "rounded-md px-2 py-1 text-xs font-semibold uppercase transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:bg-surface hover:text-foreground",
        );

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted">
                {t("courseLanguageLabel")}
            </span>
            <div
                role="group"
                aria-label={t("courseLanguageLabel")}
                className="flex items-center rounded-lg border border-border p-0.5"
            >
                {languages.map((language) => {
                    const isActive = language === currentLanguage;

                    return (
                        <button
                            key={language}
                            type="button"
                            onClick={() => handleSelect(language)}
                            aria-pressed={isActive}
                            aria-label={`${t("courseLanguageLabel")}: ${language.toUpperCase()}`}
                            className={buttonClass(isActive)}
                        >
                            {language.toUpperCase()}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
