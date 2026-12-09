import { Suspense } from "react";
import { notFound } from "next/navigation";

import { CourseHeader } from "@/components/courses/CourseHeader";
import { CourseLanguageSelector } from "@/components/courses/CourseLanguageSelector";
import { CourseLanguageSync } from "@/components/courses/CourseLanguageSync";
import { CoursePageSkeleton } from "@/components/courses/CoursePageSkeleton";
import { CourseProgressPanel } from "@/components/courses/CourseProgressPanel";
import { ModuleList } from "@/components/courses/ModuleList";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ErrorState } from "@/components/ui/ErrorState";
import { TranslatedText } from "@/components/ui/TranslatedText";
import { ApiError, getCourse, getProgress } from "@/lib/api";
import { resolveCourseLanguage } from "@/lib/progress";
import type { CourseManifest } from "@/lib/types";

// Kurssin sisältö hakee datan ja ratkaisee opetuskielen. Awaits ovat
// Suspense-rajan sisällä, joten sivun staattinen runko voidaan
// prerenderöidä ja kurssikohtainen sisältö striimata perässä.
async function CourseContent({
    params,
    searchParams,
}: PageProps<"/courses/[courseId]">) {
    const { courseId } = await params;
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

    // Kurssin opetuskieli tulee ?lang=-parametrista tai oletuskielestä.
    // Käyttöliittymän kieli on erillinen React-kontekstin asia.
    const language = resolveCourseLanguage(course, requestedLanguage);

    // Edistyminen haetaan moduulien tilamerkintöjä (aloittamatta / kesken /
    // suoritettu) varten. Jos haku epäonnistuu, moduulit näytetään
    // aloittamattomina.
    let completedLessons: string[] = [];
    let inProgressLessons: string[] = [];
    try {
        const progress = await getProgress(courseId);
        completedLessons = progress.completed_lessons;
        inProgressLessons = progress.in_progress_lessons ?? [];
    } catch {
        completedLessons = [];
        inProgressLessons = [];
    }

    return (
        <>
            <CourseLanguageSync
                courseId={courseId}
                availableLanguages={course.available_languages}
                currentLanguage={language}
                requestedLanguage={requestedLanguage}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <Breadcrumbs
                    items={[{ label: course.titles[language] }]}
                />
                <CourseLanguageSelector
                    courseId={courseId}
                    languages={course.available_languages}
                    currentLanguage={language}
                />
            </div>

            <div className="mt-6">
                <CourseHeader course={course} language={language} />
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <section aria-labelledby="modules-heading">
                    <h2
                        id="modules-heading"
                        className="text-xl font-semibold text-foreground"
                    >
                        <TranslatedText translationKey="modulesHeading" />
                    </h2>
                    <div className="mt-4">
                        <ModuleList
                            course={course}
                            language={language}
                            completedLessons={completedLessons}
                            inProgressLessons={inProgressLessons}
                        />
                    </div>
                </section>

                <aside>
                    <CourseProgressPanel
                        course={course}
                        language={language}
                    />
                </aside>
            </div>
        </>
    );
}

export default function CoursePage(
    props: PageProps<"/courses/[courseId]">,
) {
    return (
        <Suspense fallback={<CoursePageSkeleton />}>
            <CourseContent {...props} />
        </Suspense>
    );
}
