import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Cliente "visitante": só a chave pública, sem cookies nem sessão. Serve para
 * leituras do conteúdo público, que são iguais para todo mundo (por isso
 * podem ser guardadas em cache por poucos instantes).
 */
export function createPublicClient() {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
