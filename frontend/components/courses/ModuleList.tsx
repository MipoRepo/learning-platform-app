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
    completedLessons?: string[];
    inProgressLessons?: string[];
};

export function ModuleList({ course, language, completedLessons = [], inProgressLessons = [] }: ModuleListProps) {
    const modules = getOrderedModules(course);
    const completed = new Set(completedLessons);
    const inProgress = new Set(inProgressLessons);

    return (
        <ol className="space-y-5">
            {modules.map((module) => {
                const lessons = getOrderedModuleLessons(module);
                const doneCount = lessons.filter((lesson) =>
                    completed.has(lesson.lesson_id),
                ).length;
                const inProgressCount = lessons.filter(
                    (lesson) =>
                        inProgress.has(lesson.lesson_id) &&
                        !completed.has(lesson.lesson_id),
                ).length;
                const statusKey =
                    lessons.length === 0 ||
                    (doneCount === 0 && inProgressCount === 0)
                        ? "moduleStatusNotStarted"
                        : doneCount === lessons.length
                          ? "moduleStatusCompleted"
                          : "moduleStatusInProgress";
                const statusClass =
                    statusKey === "moduleStatusCompleted"
                        ? "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : statusKey === "moduleStatusInProgress"
                          ? "border-yellow-400 bg-yellow-100 text-yellow-800 dark:border-yellow-500/40 dark:bg-yellow-500/10 dark:text-yellow-300"
                          : "border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/10 dark:text-orange-300";

                return (
                    <li key={module.module_id}>
                        <section
                            id={`module-${module.module_id}`}
                            className="scroll-mt-24 rounded-xl border border-border bg-surface p-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-lg font-semibold text-foreground">
                                    {module.titles[language]}
                                </h3>
                                <span
                                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusClass}`}
                                >
                                    <span className="sr-only">
                                        <TranslatedText translationKey="moduleProgress" />:{" "}
                                    </span>
                                    <TranslatedText translationKey={statusKey} />
                                    {lessons.length > 0 && (
                                        <span aria-hidden="true">
                                            · {doneCount}/{lessons.length}
                                        </span>
                                    )}
                                </span>
                            </div>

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
