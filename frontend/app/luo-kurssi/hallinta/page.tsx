import { CourseCreationDemo } from "@/components/courses/CourseCreationDemo";

// Kurssinhallinnan demo omana sivuosiona: aihevalikko, Lorem ipsum
// -muokkausalue ja oikean paneelin välilehdet (FR-28). Pääsivu
// (/luo-kurssi) sisältää vain esittelyn ja Kurssiluettelosi.
export default function CourseManagementDemoPage() {
    return (
        <main className="px-2 py-4 sm:px-4">
            <CourseCreationDemo mode="editor" />
        </main>
    );
}
