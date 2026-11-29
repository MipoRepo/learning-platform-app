// Yleinen 404-sivu tuntemattomille reiteille. Kurssikohtainen 404 on
// omassa tiedostossaan app/courses/[courseId]/not-found.tsx.

import { NotFoundState } from "@/components/ui/NotFoundState";

export default function NotFound() {
    return (
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
            <NotFoundState
                titleKey="notFoundTitle"
                textKey="notFoundText"
            />
        </main>
    );
}
