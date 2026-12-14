import { Symbol } from "./Logo";
import type { LessonVideo } from "@/data/types";
import { youTubeEmbedUrl, youTubeId } from "@/lib/youtube";

function Placeholder({ text }: { text: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1a1b1a_0%,_#0a0a0a_70%)]">
      <Symbol className="h-8 w-auto text-graphite" />
      <p className="px-6 text-center text-[13px] text-muted">{text}</p>
    </div>
  );
}

export function VideoBlock({ video }: { video?: LessonVideo }) {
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
          <Placeholder
            text={
              video
                ? "Vídeo de exemplo. No app real, aqui toca o vídeo do YouTube enviado pelo professor."
                : "Sem vídeo nesta aula."
            }
          />
        )}
      </div>
      {video?.title && <figcaption className="mt-2.5 text-[13px] text-muted">{video.title}</figcaption>}
    </figure>
  );
}
