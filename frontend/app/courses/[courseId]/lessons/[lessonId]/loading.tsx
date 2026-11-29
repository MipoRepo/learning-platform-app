// Oppitunnin lataustila. Reitin loading.tsx näyttää saman skeletonin
// myös silloin, kun sivu ladataan kokonaan uudelleen.

import { LessonPageSkeleton } from "@/components/lessons/LessonPageSkeleton";

export default function Loading() {
    return <LessonPageSkeleton />;
}
