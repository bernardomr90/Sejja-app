// Vídeos das aulas ficam no YouTube como "não listado". O app só guarda o link.

const ID = /^[A-Za-z0-9_-]{11}$/;

/** Extrai o id de qualquer formato de link do YouTube (watch, youtu.be, shorts, live, embed). */
export function youTubeId(input: string): string | null {
  const text = input.trim();
  if (ID.test(text)) return text;
  let url: URL;
  try {
    url = new URL(text.startsWith("http") ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const [, kind, value] = url.pathname.split("/");
      if (["shorts", "live", "embed", "v"].includes(kind)) id = value ?? null;
    }
  }
  return id && ID.test(id) ? id : null;
}

/** Link de incorporação sem cookies de rastreamento até o play. */
export function youTubeEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`;
}

export function youTubeThumb(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}
