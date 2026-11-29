"use client";

// Moduulivälilehdet. Jokainen välilehti on linkki moduulin oppituntiin.
// Aktiivinen moduuli merkitään aria-current-attribuutilla, jotta
// ruudunlukija ja näppäimistökäyttäjä tietävät sijainnin.

import Link from "next/link";

import { useLanguage } from "@/contexts/LanguageProvider";
import { cn } from "@/lib/cn";
import {
    getOrderedModuleLessons,
    getOrderedModules,
} from "@/lib/progress";
import type { CourseManifest, Language } from "@/lib/types";

type ModuleTabsProps = {
    course: CourseManifest;
    activeModuleId: string;
    currentLessonId: string;
    language: Language;
};

export function ModuleTabs({
    course,
    activeModuleId,
    currentLessonId,
    language,
}: ModuleTabsProps) {
    const { t } = useLanguage();
    const modules = getOrderedModules(course);

    return (
        <nav aria-label={t("modulesHeading")}>
            <ul className="flex gap-2 overflow-x-auto pb-1">
                {modules.map((module) => {
                    const lessons = getOrderedModuleLessons(module);
                    const isActive = module.module_id === activeModuleId;

                    // Aktiivinen välilehti osoittaa nykyiseen oppituntiin.
                    // Muut välilehdet avaavat moduulin ensimmäisen oppitunnin.
                    const targetLesson = isActive
                        ? (lessons.find(
                              (lesson) =>
                                  lesson.lesson_id === currentLessonId,
                          ) ?? lessons[0])
                        : lessons[0];

                    const label = module.titles[language];
                    const tabClasses = cn(
                        "inline-flex shrink-0 items-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-border bg-surface text-foreground hover:bg-background",
                    );

                    return (
                        <li key={module.module_id}>
                            {targetLesson ? (
                                <Link
                                    href={`/courses/${course.course_id}/lessons/${targetLesson.lesson_id}?lang=${language}`}
                                    aria-current={
                                        isActive ? "page" : undefined
                                    }
                                    className={tabClasses}
                                >
                                    {label}
                                </Link>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className={cn(
                                        tabClasses,
                                        "cursor-not-allowed opacity-60",
                                    )}
                                >
                                    {label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
