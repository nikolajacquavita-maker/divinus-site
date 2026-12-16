import "server-only";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Cliente para as funções de membro. Usa a chave de serviço (só existe no
 * servidor). Sem ela, cai na chave pública — o que só funciona enquanto a
 * migração 0068 não for aplicada.
 */
export async function createMemberDbClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return createClient();

  return createServiceClient(SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
