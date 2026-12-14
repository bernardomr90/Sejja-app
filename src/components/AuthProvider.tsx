"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@/data/types";
import { fetchMe, queryClient, type AuthState } from "@/lib/data";
import { isConfigured, supabase } from "@/lib/supabase";

const AuthContext = createContext<AuthState>({ status: "loading" });

type AuthUser = { id: string; email: string } | null;

function AuthStateProvider({ children }: { children: ReactNode }) {
  // undefined = ainda lendo a sessão salva no aparelho.
  const [user, setUser] = useState<AuthUser | undefined>(undefined);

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
  if (!isConfigured) state = { status: "unconfigured" };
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
