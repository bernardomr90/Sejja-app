import { Symbol } from "./Logo";
import type { LessonVideo } from "@/data/types";
import { youTubeEmbedUrl, youTubeId } from "@/lib/youtube";

export function VideoBlock({ video, caption }: { video?: LessonVideo; caption?: string }) {
  const id = video?.src ? youTubeId(video.src) : null;

  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-surface">
        {id ? (
          <iframe
            src={youTubeEmbedUrl(id)}
            title={video?.title ?? "Vídeo da aula"}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1a1b1a_0%,_#0a0a0a_70%)]">
            <Symbol className="h-8 w-auto text-graphite" />
            <p className="px-6 text-center text-[13px] text-muted">Sem vídeo nesta aula.</p>
          </div>
        )}
      </div>
      {video?.title && (
        <figcaption className="mt-2.5 text-[13px] text-muted">
          {video.title}
          {caption && <span className="text-stone"> · {caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
