/** Link da página de uma aula. `session` destaca o dia/turma de onde o aluno veio. */
export function lessonHref(id: string, session?: string) {
  return `/aulas/ver?id=${encodeURIComponent(id)}${session ? `&s=${encodeURIComponent(session)}` : ""}`;
}
