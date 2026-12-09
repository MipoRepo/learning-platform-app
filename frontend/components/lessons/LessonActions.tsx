"use client";

// Oppitunnin toimintopainikkeet: suoritusmerkintä ja siirtyminen
// edelliseen tai seuraavaan oppituntiin. Suoritusmerkintä tehdään
// optimistisesti: käyttöliittymä päivittyy heti ja virheen sattuessa
// edellinen tila palautetaan.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, buttonClassName } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageProvider";
import {
    markLessonCompleted,
    markLessonInProgress,
    unmarkLessonCompleted,
    unmarkLessonInProgress,
} from "@/lib/api";
import type { CourseProgress } from "@/lib/types";

type LessonActionsProps = {
    courseId: string;
    lessonId: string;
    initialProgress: CourseProgress;
    previousHref: string | null;
    nextHref: string | null;
};

export function LessonActions({
    courseId,
    lessonId,
    initialProgress,
    previousHref,
    nextHref,
}: LessonActionsProps) {
    const { t } = useLanguage();
    const router = useRouter();
    const [progress, setProgress] = useState(initialProgress);
    const [pending, setPending] = useState(false);
    const [failed, setFailed] = useState(false);

    const completed = progress.completed_lessons.includes(lessonId);
    const inProgress = progress.in_progress_lessons.includes(lessonId);

    async function handleToggle() {
        if (pending) {
            return;
        }

        const previousProgress = progress;
        const optimisticLessons = completed
            ? progress.completed_lessons.filter((id) => id !== lessonId)
            : [...progress.completed_lessons, lessonId];

        // Optimistinen päivitys ennen backend-vastausta. Valmistuminen
        // poistaa oppitunnin kesken-listalta.
        setProgress({
            ...progress,
            completed_lessons: optimisticLessons,
            in_progress_lessons: completed
                ? progress.in_progress_lessons
                : progress.in_progress_lessons.filter((id) => id !== lessonId),
        });
        setPending(true);
        setFailed(false);

        try {
            const updated = completed
                ? await unmarkLessonCompleted(courseId, lessonId)
                : await markLessonCompleted(courseId, lessonId);

            setProgress(updated);
            // Päivitetään palvelinkomponentit, jotta sivupalkin
            // suoritusmerkit vastaavat tallennettua tilaa.
            router.refresh();
        } catch {
            // Virheessä palautetaan edellinen tila ja näytetään ilmoitus.
            setProgress(previousProgress);
            setFailed(true);
        } finally {
            setPending(false);
        }
    }

    async function handleToggleInProgress() {
        if (pending) {
            return;
        }

        const previousProgress = progress;
        const optimisticInProgress = inProgress
            ? progress.in_progress_lessons.filter((id) => id !== lessonId)
            : [...progress.in_progress_lessons, lessonId];

        // Optimistinen päivitys ennen backend-vastausta.
        setProgress({
            ...progress,
            in_progress_lessons: optimisticInProgress,
        });
        setPending(true);
        setFailed(false);

        try {
            const updated = inProgress
                ? await unmarkLessonInProgress(courseId, lessonId)
                : await markLessonInProgress(courseId, lessonId);

            setProgress(updated);
            router.refresh();
        } catch {
            // Virheessä palautetaan edellinen tila ja näytetään ilmoitus.
            setProgress(previousProgress);
            setFailed(true);
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="mt-8 border-t border-border pt-6">
            {failed ? (
                <p
                    role="alert"
                    className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
                >
                    {t("completionError")}
                </p>
            ) : null}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant={completed ? "secondary" : "primary"}
                        onClick={handleToggle}
                        disabled={pending}
                        aria-pressed={completed}
                        aria-busy={pending}
                    >
                        {completed ? t("markIncomplete") : t("markCompleted")}
                    </Button>
                    {!completed && (
                        <Button
                            variant="secondary"
                            onClick={handleToggleInProgress}
                            disabled={pending}
                            aria-pressed={inProgress}
                            aria-busy={pending}
                        >
                            {inProgress
                                ? t("markNotInProgress")
                                : t("markInProgress")}
                        </Button>
                    )}
                </div>

                <nav
                    aria-label={t("lessonsHeading")}
                    className="flex items-center gap-2"
                >
                    {previousHref ? (
                        <Link
                            href={previousHref}
                            className={buttonClassName("secondary")}
                        >
                            <span aria-hidden="true">←</span>{" "}
                            {t("previousLesson")}
                        </Link>
                    ) : (
                        <span
                            aria-disabled="true"
                            className={buttonClassName(
                                "secondary",
                                "pointer-events-none opacity-50",
                            )}
                        >
                            <span aria-hidden="true">←</span>{" "}
                            {t("previousLesson")}
                        </span>
                    )}

                    {nextHref ? (
                        <Link
                            href={nextHref}
                            className={buttonClassName("secondary")}
                        >
                            {t("nextLesson")}{" "}
                            <span aria-hidden="true">→</span>
                        </Link>
                    ) : (
                        <span
                            aria-disabled="true"
                            className={buttonClassName(
                                "secondary",
                                "pointer-events-none opacity-50",
                            )}
                        >
                            {t("nextLesson")}{" "}
                            <span aria-hidden="true">→</span>
                        </span>
                    )}
                </nav>
            </div>
        </div>
    );
}
