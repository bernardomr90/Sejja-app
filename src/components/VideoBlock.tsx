"use client";

import { Symbol } from "./Logo";
import { useVideoUrl } from "@/lib/localStore";
import type { LessonVideo } from "@/data/types";

const isEmbed = (src: string) => /youtube\.com|youtu\.be|vimeo\.com/.test(src);

function Placeholder({ text }: { text: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1a1b1a_0%,_#0a0a0a_70%)]">
      <Symbol className="h-8 w-auto text-graphite" />
      <p className="px-6 text-center text-[13px] text-muted">{text}</p>
    </div>
  );
}

export function VideoBlock({ video }: { video?: LessonVideo }) {
  const { url, missing } = useVideoUrl(video?.localId);
  const src = video?.src || url;

  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-surface">
        {src && isEmbed(src) ? (
          <iframe
            src={src}
            title={video?.title ?? "Vídeo da aula"}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : src ? (
          <video src={src} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full bg-ink object-contain" />
        ) : (
          <Placeholder
            text={
              missing
                ? "Este vídeo foi enviado em outro aparelho."
                : video
                  ? "Vídeo de exemplo. No app real, aqui toca o vídeo enviado pelo professor."
                  : "Sem vídeo nesta aula."
            }
          />
        )}
      </div>
      {video?.title && <figcaption className="mt-2.5 text-[13px] text-muted">{video.title}</figcaption>}
    </figure>
  );
}
