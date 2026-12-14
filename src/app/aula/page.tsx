import type { Metadata } from "next";
import { Symbol } from "@/components/Logo";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { weeklyLesson } from "@/data/mock";

export const metadata: Metadata = { title: "Aula da Semana" };

export default function WeeklyLessonPage() {
  const lesson = weeklyLesson;
  return (
    <>
      <PageHeader eyebrow={lesson.block} title={lesson.theme} subtitle={lesson.weekLabel} />

      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-surface">
        {lesson.videoUrl ? (
          <iframe
            src={lesson.videoUrl}
            title={`Vídeo: ${lesson.theme}`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1a1b1a_0%,_#0a0a0a_70%)]">
            <Symbol className="h-8 w-auto text-graphite" />
            <p className="text-[13px] text-muted">Vídeo da aula em breve</p>
          </div>
        )}
      </div>
      <p className="mt-3 text-[13px] text-muted">Prof. {lesson.coach}</p>

      <p className="mt-8 text-[17px] leading-relaxed text-stone">{lesson.intro}</p>

      <SectionTitle aside={`${lesson.topics.length} pontos`}>Resumo</SectionTitle>
      <ol className="border-t border-line">
        {lesson.topics.map((topic, i) => (
          <li key={topic.title} className="flex gap-5 border-b border-line py-5">
            <span className="pt-0.5 text-[13px] font-medium tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="text-[15px] font-medium">{topic.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{topic.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
