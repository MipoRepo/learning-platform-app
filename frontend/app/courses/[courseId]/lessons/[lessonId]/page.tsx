import { Suspense } from "react";
import { notFound } from "next/navigation";

import { CourseLanguageSelector } from "@/components/courses/CourseLanguageSelector";
import { CourseLanguageSync } from "@/components/courses/CourseLanguageSync";
import { LessonActions } from "@/components/lessons/LessonActions";
import { LessonBlocks } from "@/components/lessons/LessonBlocks";
import { LessonHeader } from "@/components/lessons/LessonHeader";
import { LessonPageSkeleton } from "@/components/lessons/LessonPageSkeleton";
import { LessonSidebar } from "@/components/lessons/LessonSidebar";
import { ModuleTabs } from "@/components/lessons/ModuleTabs";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import { ErrorState } from "@/components/ui/ErrorState";
import { TranslatedText } from "@/components/ui/TranslatedText";
import { ApiError, getCourse, getLesson, getProgress } from "@/lib/api";
import {
    getAdjacentLessons,
    getModuleForLesson,
    resolveCourseLanguage,
} from "@/lib/progress";
import type {
    CourseManifest,
    CourseProgress,
    Language,
    LessonDetail,
} from "@/lib/types";

// Tyhjä edistyminen, jota käytetään, jos edistymisen haku epäonnistuu.
// Oppitunnin lukeminen ei saa estyä pelkän edistymisvirheen takia.
function emptyProgress(language: Language): CourseProgress {
    return {
        preferred_course_language: language,
        completed_lessons: [],
        in_progress_lessons: [],
        last_accessed_lesson: null,
        completion_percentage: 0,
    };
}

async function LessonContent({
    params,
    searchParams,
}: PageProps<"/courses/[courseId]/lessons/[lessonId]">) {
    const { courseId, lessonId } = await params;
    const query = await searchParams;
    const requestedLanguage = Array.isArray(query.lang)
        ? query.lang[0]
        : query.lang;

    let course: CourseManifest | null = null;
    let failed = false;
    let missing = false;
    let errorMessage: string | undefined;

    // Vain datan haku on try/catch-lohkossa. JSX rakennetaan vasta
    // lohkon jälkeen, kuten Reactin lint-sääntö edellyttää.
    try {
        course = await getCourse(courseId);
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            missing = true;
        } else {
            failed = true;
            errorMessage = error instanceof Error ? error.message : undefined;
        }
    }

    if (missing) {
        notFound();
    }

    if (failed) {
        return <ErrorState details={errorMessage} />;
    }

    if (!course) {
        notFound();
    }

    const language = resolveCourseLanguage(course, requestedLanguage);
    let lesson: LessonDetail | null = null;
    let languageFallback = false;

    try {
        lesson = await getLesson(courseId, lessonId, language);
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            // Kurssi voi tukea kieltä, vaikka yksittäiseltä oppitunnilta
            // puuttuisi sen kieliversio. Silloin yritetään oletuskieltä.
            if (language !== course.default_language) {
                try {
                    lesson = await getLesson(
                        courseId,
                        lessonId,
                        course.default_language,
                    );
                    languageFallback = true;
                } catch {
                    missing = true;
                }
            } else {
                missing = true;
            }
        } else {
            failed = true;
            errorMessage = error instanceof Error ? error.message : undefined;
        }
    }

    if (missing) {
        notFound();
    }

    if (failed) {
        return <ErrorState details={errorMessage} />;
    }

    if (!lesson) {
        notFound();
    }

    const activeModule = getModuleForLesson(course, lessonId);

    if (!activeModule) {
        notFound();
    }

    // Jos kieliversio puuttui, myös kaikki linkit osoittavat oletuskieleen.
    const activeLanguage = languageFallback
        ? course.default_language
        : language;
    const { previous, next } = getAdjacentLessons(course, lessonId);
    const previousHref = previous
        ? `/courses/${courseId}/lessons/${previous.lesson_id}?lang=${activeLanguage}`
        : null;
    const nextHref = next
        ? `/courses/${courseId}/lessons/${next.lesson_id}?lang=${activeLanguage}`
        : null;

    let progress = emptyProgress(activeLanguage);

    try {
        progress = await getProgress(courseId);
    } catch {
        // Edistymisen puuttuminen ei estä oppitunnin lukemista.
        progress = emptyProgress(activeLanguage);
    }

    return (
        <>
            <CourseLanguageSync
                courseId={courseId}
                availableLanguages={course.available_languages}
                currentLanguage={activeLanguage}
                requestedLanguage={requestedLanguage}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <Breadcrumbs
                    items={[
                        {
                            label: course.titles[activeLanguage],
                            href: `/courses/${courseId}?lang=${activeLanguage}`,
                        },
                        {
                            label: activeModule.titles[activeLanguage],
                            href: `/courses/${courseId}?lang=${activeLanguage}#module-${activeModule.module_id}`,
                        },
                        { label: lesson.title },
                    ]}
                />
                <CourseLanguageSelector
                    courseId={courseId}
                    languages={course.available_languages}
                    currentLanguage={activeLanguage}
                />
            </div>

            <div className="mt-6">
                <LessonHeader
                    course={course}
                    module={activeModule}
                    lesson={lesson}
                    language={activeLanguage}
                />
            </div>

            {languageFallback ? (
                <div className="mt-6">
                    <Callout variant="info">
                        <TranslatedText translationKey="languageFallbackNotice" />
                    </Callout>
                </div>
            ) : null}

            <div className="mt-8">
                <ModuleTabs
                    course={course}
                    activeModuleId={activeModule.module_id}
                    currentLessonId={lessonId}
                    language={activeLanguage}
                />
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
                <aside className="hidden lg:block">
                    <LessonSidebar
                        idPrefix="desktop"
                        course={course}
                        module={activeModule}
                        currentLessonId={lessonId}
                        language={activeLanguage}
                        completedLessons={progress.completed_lessons}
                    />
                </aside>

                <div>
                    <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
                        <summary className="cursor-pointer text-sm font-semibold text-foreground">
                            <TranslatedText translationKey="lessonsHeading" />
                        </summary>
                        <div className="mt-4">
                            <LessonSidebar
                                idPrefix="mobile"
                                course={course}
                                module={activeModule}
                                currentLessonId={lessonId}
                                language={activeLanguage}
                                completedLessons={progress.completed_lessons}
                            />
                        </div>
                    </details>

                    <article
                        lang={lesson.language}
                        className="rounded-xl border border-border bg-background p-6 sm:p-8"
                    >
                        <LessonBlocks blocks={lesson.blocks} />
                        <LessonActions
                            courseId={courseId}
                            lessonId={lessonId}
                            initialProgress={progress}
                            previousHref={previousHref}
                            nextHref={nextHref}
                        />
                    </article>
                </div>
            </div>
        </>
    );
}

export default function LessonPage(
    props: PageProps<"/courses/[courseId]/lessons/[lessonId]">,
) {
    return (
        <Suspense fallback={<LessonPageSkeleton />}>
            <LessonContent {...props} />
        </Suspense>
    );
}
