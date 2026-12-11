import { Suspense } from "react";
import Image from "next/image";

import { CourseCategories } from "@/components/courses/CourseCategories";
import { CreateCourseEntry } from "@/components/courses/CreateCourseEntry";
import { CourseGrid } from "@/components/courses/CourseGrid";
import { CourseGridSkeleton } from "@/components/courses/CourseGridSkeleton";
import { CourseLibraryIntro } from "@/components/courses/CourseLibraryIntro";
import { FutureFeatures } from "@/components/courses/FutureFeatures";
import { SystemPitch } from "@/components/courses/SystemPitch";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { getCourses } from "@/lib/api";
import type { CourseManifest } from "@/lib/types";

// Kurssilista haetaan palvelinkomponentissa. Next.js 16:n Cache Components
// vaatii, että dynaaminen haku on Suspense-rajan sisällä. Silloin sivun
// staattinen runko näkyy heti ja kurssit striimataan perässä.
async function CourseLibrary() {
    let courses: CourseManifest[] | null = null;
    let failed = false;
    let errorMessage: string | undefined;

    // Vain datan haku on try/catch-lohkossa. Reactin lint-sääntö muistuttaa,
    // ettei JSX:n rakentamista pidä laittaa try/catchin sisään, koska
    // komponenttien renderöintivirheet eivät palaudu tähän lohkoon.
    try {
        courses = await getCourses();
    } catch (error) {
        failed = true;
        errorMessage = error instanceof Error ? error.message : undefined;
    }

    if (failed) {
        return <ErrorState details={errorMessage} />;
    }

    if (!courses || courses.length === 0) {
        return <EmptyState />;
    }

    return <CourseGrid courses={courses} />;
}

// Kurssikirjaston sivu. Staattinen otsikko näytetään heti ja
// kurssilista striimataan Suspense-rajan sisältä.
export default function HomePage() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <figure className="overflow-hidden rounded-2xl border border-border shadow-sm">
                <Image
                    src="/images/hero-learning-platform.webp"
                    alt="Knowvera: kannettavalla tietokoneella näkyy kurssinäkymä ja opiskelun edistyminen"
                    width={1536}
                    height={1024}
                    priority
                    className="h-auto w-full"
                />
            </figure>
            <SystemPitch />
            <div className="mt-10">
                <CourseLibraryIntro />
            </div>
            <div className="mt-10">
                <Suspense fallback={<CourseGridSkeleton />}>
                    <CourseLibrary />
                </Suspense>
            </div>

            <CreateCourseEntry />

            <FutureFeatures />

            <CourseCategories />
        </main>
    );
}
