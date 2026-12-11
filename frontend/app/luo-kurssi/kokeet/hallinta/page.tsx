import { ExamsManagementDemo } from "@/components/courses/ExamsDemo";

// Kokeiden hallinnan demo omana sivunaan: vasen valikko, asiakirjaeditori
// ja oikean paneelin välilehdet (sama rakenne kuin kurssinhallinnassa).
export default function ExamsManagementPage() {
    return (
        <main className="px-2 py-4 sm:px-4">
            <ExamsManagementDemo />
        </main>
    );
}
