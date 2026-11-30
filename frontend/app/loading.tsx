// Juuren lataustila näytetään, kun kurssikirjaston sivu latautuu
// ensimmäistä kertaa. Skeleton ei sisällä tekstiä, joten se ei tarvitse
// kielikontekstia.

import { CourseLibrarySkeleton } from "@/components/courses/CourseLibrarySkeleton";

export default function Loading() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <CourseLibrarySkeleton />
        </main>
    );
}
