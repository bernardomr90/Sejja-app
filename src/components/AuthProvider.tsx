"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Session } from "@/data/types";
import { fetchMe, isDemo, queryClient, type AuthState } from "@/lib/data";
import { getDemoSession, subscribeDemoSession } from "@/lib/demo";
import { isConfigured, supabase } from "@/lib/supabase";

const AuthContext = createContext<AuthState>({ status: "loading" });

type AuthUser = { id: string; email: string } | null;

const noopSubscribe = () => () => {};

function AuthStateProvider({ children }: { children: ReactNode }) {
  // undefined = ainda lendo a sessão salva no aparelho.
  const [user, setUser] = useState<AuthUser | undefined>(undefined);
  // Modo demonstração: sessão salva no aparelho. undefined na renderização do servidor.
  const demoSession = useSyncExternalStore(
    isDemo ? subscribeDemoSession : noopSubscribe,
    () => (isDemo ? getDemoSession() : null),
    () => undefined,
  );

  useEffect(() => {
    if (!isConfigured) return;
    const auth = supabase().auth;
    auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
    });
    const { data } = auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser((prev) => {
        const next = u ? { id: u.id, email: u.email ?? "" } : null;
        return prev?.id === next?.id ? prev : next;
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const me = useQuery({
    queryKey: ["me", user?.id],
    queryFn: fetchMe,
    enabled: isConfigured && !!user,
    staleTime: 5 * 60_000,
  });

  let state: AuthState;
  if (isDemo) state = demoSession === undefined ? { status: "loading" } : demoSession ? { status: "signedIn", session: demoSession } : { status: "signedOut" };
  else if (user === undefined) state = { status: "loading" };
  else if (user === null) state = { status: "signedOut" };
  else if (me.isPending) state = { status: "loading" };
  else if (me.isError) state = { status: "error" };
  else if (!me.data) state = { status: "noAccess", email: user.email };
  else state = { status: "signedIn", session: me.data };

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthStateProvider>{children}</AuthStateProvider>
    </QueryClientProvider>
  );
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

/** Usuário conectado com acesso ativo, ou null. */
export function useSession(): Session | null {
  const auth = useAuth();
  return auth.status === "signedIn" ? auth.session : null;
}
