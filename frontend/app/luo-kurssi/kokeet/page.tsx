import { ExamsFrontPage } from "@/components/courses/ExamsDemo";

// Kokeiden ja testien luonnin etusivu: koepohjien valinta ja luettelo
// luoduista kokeista (FR-21 / FR-10). Hallinta avautuu omana sivunaan.
export default function ExamsCreationPage() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <ExamsFrontPage />
        </main>
    );
}
