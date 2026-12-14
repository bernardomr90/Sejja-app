import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonDetail } from "@/components/LessonDetail";

export const metadata: Metadata = { title: "Aula" };

export default function LessonPage() {
  return (
    <Suspense fallback={null}>
      <LessonDetail />
    </Suspense>
  );
}
