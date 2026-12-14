"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useHydrated, useSession } from "@/lib/localStore";

const PUBLIC = ["/entrar"];

/** Sem sessão, manda para /entrar. Com sessão, /entrar volta para o início. */
export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const hydrated = useHydrated();
  const isPublic = PUBLIC.includes(pathname);

  useEffect(() => {
    if (!hydrated) return;
    if (!session && !isPublic) router.replace("/entrar");
    if (session && isPublic) router.replace("/");
  }, [hydrated, session, isPublic, router]);

  if (!hydrated) return null;
  if (!session && !isPublic) return null;
  return <>{children}</>;
}
