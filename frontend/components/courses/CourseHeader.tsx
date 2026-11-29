// Kurssin otsikko, kuvaus ja kielimerkinnät. Komponentti on
// palvelinkomponentti: kurssin opetuskieli tulee propsina ja
// käyttöliittymän pienet tekstit hoidetaan TranslatedText-komponentilla.

import type { CourseManifest, Language } from "@/lib/types";
import { TranslatedText } from "@/components/ui/TranslatedText";

type CourseHeaderProps = {
    course: CourseManifest;
    language: Language;
};

export function CourseHeader({ course, language }: CourseHeaderProps) {
    return (
        <header className="border-b border-border pb-8">
            <p className="text-sm font-medium uppercase tracking-wide text-accent">
                <TranslatedText translationKey="courseEyebrow" />
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {course.titles[language]}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
                {course.descriptions[language]}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="sr-only">
                        <TranslatedText translationKey="languagesLabel" />:
                    </span>
                    {course.available_languages.map((courseLanguage) => (
                        <span
                            key={courseLanguage}
                            className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted"
                        >
                            {courseLanguage}
                        </span>
                    ))}
                </div>
                <span aria-hidden="true">·</span>
                <span>
                    <span className="sr-only">
                        <TranslatedText translationKey="estimatedDuration" />:{" "}
                    </span>
                    {course.estimated_hours} h
                </span>
            </div>
        </header>
    );
}
