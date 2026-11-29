// Kurssin lataustila. Reitin loading.tsx näyttää saman skeletonin
// myös silloin, kun sivua ladataan kokonaan uudelleen.

import { CoursePageSkeleton } from "@/components/courses/CoursePageSkeleton";

export default function Loading() {
    return <CoursePageSkeleton />;
}
