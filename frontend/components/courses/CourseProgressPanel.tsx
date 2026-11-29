"use client";

// Kurssin edistymispaneeli hakee edistymisen asiakaspuolella ja valitsee
// seuraavan oppitunnin. Prosenttiluku tulee aina backendistä, jotta
// laskenta pysyy yhdessä paikassa.

import { useEffect, useState } from "react";

import { useLanguage } from "@/contexts/LanguageProvider";
import { getProgress } from "@/lib/api";
import { getOrderedLessons, resolveNextLesson } from "@/lib/progress";
import type { CourseManifest, CourseProgress, Language } from "@/lib/types";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ContinueButton } from "./ContinueButton";

type CourseProgressPanelProps = {
    course: CourseManifest;
    language: Language;
};

export function CourseProgressPanel({
    course,
    language,
}: CourseProgressPanelProps) {
    const { t } = useLanguage();
    const [progress, setProgress] = useState<CourseProgress | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        // cancelled-lippu estää tilan päivittämisen unmountin jälkeen.
        let cancelled = false;

        getProgress(course.course_id)
            .then((data) => {
                if (!cancelled) {
                    setProgress(data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setFailed(true);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [course.course_id]);

    const totalLessons = getOrderedLessons(course).length;
    const nextLesson = progress ? resolveNextLesson(course, progress) : null;
    const continueHref = nextLesson
        ? `/courses/${course.course_id}/lessons/${nextLesson.lesson_id}?lang=${language}`
        : null;

    return (
        <section
            aria-labelledby="course-progress-heading"
            className="rounded-xl border border-border bg-surface p-6"
        >
            <h2
                id="course-progress-heading"
                className="text-lg font-semibold text-foreground"
            >
                {t("progressLabel")}
            </h2>

            {failed ? (
                <p className="mt-4 text-sm text-muted">
                    {t("progressUnavailable")}
                </p>
            ) : !progress ? (
                <div className="mt-4 space-y-3" aria-live="polite">
                    <div className="h-2 w-full animate-pulse rounded-full bg-border" />
                    <p className="text-sm text-muted">
                        {t("progressLoading")}
                    </p>
                </div>
            ) : (
                <>
                    <p className="mt-4 text-3xl font-bold text-foreground">
                        {progress.completion_percentage} %
                    </p>
                    <div className="mt-3">
                        <ProgressBar
                            percentage={progress.completion_percentage}
                            label={`${t("progressLabel")}: ${progress.completion_percentage} %`}
                        />
                    </div>
                    <p className="mt-2 text-sm text-muted">
                        {progress.completed_lessons.length} / {totalLessons}{" "}
                        {t("completedSuffix")}
                    </p>

                    {totalLessons > 0 ? (
                        <div className="mt-5">
                            <ContinueButton
                                href={continueHref}
                                hasStarted={
                                    progress.completed_lessons.length > 0
                                }
                            />
                        </div>
                    ) : (
                        <p className="mt-4 text-sm text-muted">
                            {t("noLessons")}
                        </p>
                    )}
                </>
            )}
        </section>
    );
}
