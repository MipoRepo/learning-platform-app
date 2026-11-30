// Moduulilista näyttää kurssin moduulit ja niiden oppitunnit
// järjestyksessä. Kurssin opetuskieli tulee propsina, joten komponentti
// voi pysyä palvelinkomponenttina.

import Link from "next/link";

import type { CourseManifest, Language } from "@/lib/types";
import {
    getOrderedModuleLessons,
    getOrderedModules,
} from "@/lib/progress";
import { TranslatedText } from "@/components/ui/TranslatedText";

type ModuleListProps = {
    course: CourseManifest;
    language: Language;
};

export function ModuleList({ course, language }: ModuleListProps) {
    const modules = getOrderedModules(course);

    return (
        <ol className="space-y-5">
            {modules.map((module) => {
                const lessons = getOrderedModuleLessons(module);

                return (
                    <li key={module.module_id}>
                        <section
                            id={`module-${module.module_id}`}
                            className="scroll-mt-24 rounded-xl border border-border bg-surface p-5"
                        >
                            <h3 className="text-lg font-semibold text-foreground">
                                {module.titles[language]}
                            </h3>

                            {lessons.length === 0 ? (
                                <p className="mt-3 text-sm text-muted">
                                    <TranslatedText translationKey="noLessons" />
                                </p>
                            ) : (
                                <ul className="mt-3 divide-y divide-border">
                                    {lessons.map((lesson) => (
                                        <li key={lesson.lesson_id}>
                                            <Link
                                                href={`/courses/${course.course_id}/lessons/${lesson.lesson_id}?lang=${language}`}
                                                className="flex items-center justify-between gap-4 rounded-md py-3 text-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                                            >
                                                <span className="font-medium text-foreground">
                                                    {lesson.titles[language]}
                                                </span>
                                                <span className="shrink-0 text-xs text-muted">
                                                    {lesson.estimated_minutes} min
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </li>
                );
            })}
        </ol>
    );
}
