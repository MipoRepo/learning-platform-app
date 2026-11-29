// Oppituntin sivupalkki näyttää aktiivisen moduulin edistymisen ja
// oppitunnit. Komponentti on palvelinkomponentti, joten suoritusmerkit
// tulevat valmiiksi palvelimelta. LessonActions päivittää ne kutsumalla
// router.refresh-funktiota merkinnän jälkeen.

import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { TranslatedText } from "@/components/ui/TranslatedText";
import { cn } from "@/lib/cn";
import {
    getModuleCompletion,
    getOrderedModuleLessons,
} from "@/lib/progress";
import type { CourseManifest, Language, ModuleInfo } from "@/lib/types";

type LessonSidebarProps = {
    // Sama sivupalkki renderöidään sekä työpöydälle että mobiilin
    // details-elementtiin. idPrefix pitää otsikoiden id:t yksilöllisinä.
    idPrefix: string;
    course: CourseManifest;
    module: ModuleInfo;
    currentLessonId: string;
    language: Language;
    completedLessons: string[];
};

export function LessonSidebar({
    idPrefix,
    course,
    module,
    currentLessonId,
    language,
    completedLessons,
}: LessonSidebarProps) {
    const lessons = getOrderedModuleLessons(module);
    const completion = getModuleCompletion(module, completedLessons);
    const headingId = `${idPrefix}-module-progress-heading`;

    return (
        <section
            aria-labelledby={headingId}
            className="rounded-xl border border-border bg-surface p-5"
        >
            <h2
                id={headingId}
                className="text-xs font-semibold uppercase tracking-wide text-muted"
            >
                <TranslatedText translationKey="moduleProgress" />
            </h2>
            <p className="mt-2 text-2xl font-bold text-foreground">
                {completion.percentage} %
            </p>
            <div className="mt-2">
                <ProgressBar
                    percentage={completion.percentage}
                    labelledBy={headingId}
                />
            </div>
            <p className="mt-2 text-xs text-muted">
                {completion.completed} / {completion.total}
            </p>

            <h3
                id={`${idPrefix}-lessons-heading`}
                className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted"
            >
                <TranslatedText translationKey="lessonsHeading" />
            </h3>
            <nav aria-labelledby={`${idPrefix}-lessons-heading`}>
                <ul className="mt-3 space-y-1">
                    {lessons.map((lesson) => {
                        const isCurrent = lesson.lesson_id === currentLessonId;
                        const isCompleted = completedLessons.includes(
                            lesson.lesson_id,
                        );

                        return (
                            <li key={lesson.lesson_id}>
                                <Link
                                    href={`/courses/${course.course_id}/lessons/${lesson.lesson_id}?lang=${language}`}
                                    aria-current={
                                        isCurrent ? "page" : undefined
                                    }
                                    className={cn(
                                        "flex items-start gap-2 rounded-md px-2 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                                        isCurrent
                                            ? "bg-background font-semibold text-accent"
                                            : "text-foreground hover:bg-background",
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "mt-0.5 text-xs",
                                            isCompleted
                                                ? "text-accent"
                                                : "text-muted",
                                        )}
                                    >
                                        {isCompleted ? "✓" : "○"}
                                    </span>
                                    <span className="sr-only">
                                        {isCompleted ? (
                                            <TranslatedText translationKey="lessonCompleted" />
                                        ) : (
                                            <TranslatedText translationKey="lessonNotCompleted" />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        {lesson.titles[language]}
                                    </span>
                                    <span className="shrink-0 text-xs text-muted">
                                        {lesson.estimated_minutes} min
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </section>
    );
}
