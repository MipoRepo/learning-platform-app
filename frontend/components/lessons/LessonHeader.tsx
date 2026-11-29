// Oppitunnin otsikkoalue. Palvelinkomponentti näyttää paluulinkin
// kurssille, moduulin nimen, oppitunnin otsikon ja kestoarvion.

import Link from "next/link";

import { TranslatedText } from "@/components/ui/TranslatedText";
import type {
    CourseManifest,
    Language,
    LessonDetail,
    ModuleInfo,
} from "@/lib/types";

type LessonHeaderProps = {
    course: CourseManifest;
    module: ModuleInfo;
    lesson: LessonDetail;
    language: Language;
};

export function LessonHeader({
    course,
    module,
    lesson,
    language,
}: LessonHeaderProps) {
    return (
        <header className="border-b border-border pb-8">
            <Link
                href={`/courses/${course.course_id}?lang=${language}`}
                className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
                <span aria-hidden="true">←</span>
                <TranslatedText translationKey="backToCourse" />
            </Link>

            <p className="mt-6 text-sm font-medium uppercase tracking-wide text-accent">
                {module.titles[language]}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {lesson.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
                <span>
                    <span className="sr-only">
                        <TranslatedText translationKey="estimatedDuration" />
                        {": "}
                    </span>
                    {lesson.estimated_minutes} min
                </span>
                <span aria-hidden="true">·</span>
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                    {lesson.language}
                </span>
            </div>
        </header>
    );
}
