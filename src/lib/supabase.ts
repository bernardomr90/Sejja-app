"use client";

// Cliente do Supabase (banco e login). A chave "anon" é pública por natureza:
// quem protege os dados são as permissões (RLS) definidas em supabase/schema.sql.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false enquanto as variáveis de ambiente não foram definidas na Vercel. */
export const isConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!isConfigured) throw new Error("Supabase não configurado.");
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // Login por código digitado no app; não há link para ler na URL.
        detectSessionInUrl: false,
        storageKey: "sejja.auth",
      },
    });
  }
  return client;
}
