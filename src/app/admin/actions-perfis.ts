"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { MemberStatus } from "@/lib/types";

export async function setPerfilStatus(id: string, status: MemberStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("perfis").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/perfis");
}

export async function deletePerfil(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("perfis").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/perfis");
}
