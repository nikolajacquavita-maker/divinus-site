import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";
import { createMemberSession, getSessionMemberId, clearMemberSession } from "@/lib/auth/session";
import type { Member } from "@/lib/types";

export async function signupMember(
  name: string,
  email: string,
  password: string,
  cpf: string,
  telefone: string,
) {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("member_signup", {
    p_name: name,
    p_email: email,
    p_password: password,
    p_cpf: cpf,
    p_telefone: telefone,
  });

  if (error) {
    return { error: error.message, memberId: null };
  }

  const row = data?.[0];
  if (row?.id) {
    await createMemberSession(row.id);
  }

  return { error: null, memberId: (row?.id ?? null) as string | null };
}

export async function loginMember(email: string, password: string) {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("member_login", {
    p_email: email,
    p_password: password,
  });

  if (error) {
    return { error: error.message };
  }

  const row = data?.[0];
  if (!row?.id) {
    return { error: "E-mail ou senha incorretos." };
  }

  await createMemberSession(row.id);
  return { error: null };
}

export async function loginWithGoogle(email: string, name: string, googleSub: string) {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("member_oauth_upsert", {
    p_email: email,
    p_name: name,
    p_google_sub: googleSub,
  });

  if (error) {
    return { error: error.message };
  }

  const row = data?.[0];
  if (!row?.out_id) {
    return { error: "Não foi possível entrar com o Google." };
  }

  await createMemberSession(row.out_id);
  return { error: null, memberId: row.out_id as string };
}

export async function completarCadastro(memberId: string, cpf: string, telefone: string) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("member_completar", {
    p_id: memberId,
    p_cpf: cpf,
    p_telefone: telefone,
  });
  return { error: error?.message ?? null };
}

export async function logoutMember() {
  await clearMemberSession();
}

export async function getCurrentMember(): Promise<Member | null> {
  const memberId = await getSessionMemberId();
  if (!memberId) return null;
  return getMemberById(memberId);
}

export async function getMemberById(memberId: string): Promise<Member | null> {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("get_member", { p_id: memberId });
  if (error || !data?.[0]) return null;

  return data[0] as Member;
}
