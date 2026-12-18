import { createPublicClient } from "@/lib/supabase/public";
import { cacheCurto } from "@/lib/cache-curto";
import type { Challenge, CommunityEvent, Feeling, HeroMessage, Message, Product, ProductUniverse } from "@/lib/types";

const VISIBLE_STATUSES = ["active", "coming_soon"] as const;

// Conteúdo público: guardado por 60 s (ver cache-curto.ts).
const TTL = 60_000;

const TODOS_OS_UNIVERSOS: ProductUniverse[] = ["water", "performance", "essentials"];

export async function getVisibleUniverses(): Promise<ProductUniverse[]> {
  try {
    return await cacheCurto("universos", TTL, async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase.from("universe_settings").select("universe, is_visible");
      if (error || !data) throw error ?? new Error("sem dados");

      const hidden = new Set(data.filter((row) => !row.is_visible).map((row) => row.universe));
      return TODOS_OS_UNIVERSOS.filter((u) => !hidden.has(u));
    });
  } catch (error) {
    console.error("getVisibleUniverses", error);
    // se a tabela ainda não existir (migration não rodada) ou o banco falhar, mostra todas
    // (essa resposta de emergência não fica em cache)
    return TODOS_OS_UNIVERSOS;
  }
}

export async function getActiveProducts(): Promise<Product[]> {
  return cacheCurto("produtos", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .in("status", VISIBLE_STATUSES)
      .order("universe", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("getActiveProducts", error);
      return [];
    }
    return data as Product[];
  });
}

export async function getActiveProductsByUniverse(
  universe: ProductUniverse,
): Promise<Product[]> {
  return cacheCurto(`produtos:${universe}`, TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .in("status", VISIBLE_STATUSES)
      .eq("universe", universe)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("getActiveProductsByUniverse", error);
      return [];
    }
    return data as Product[];
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .in("status", VISIBLE_STATUSES)
    .maybeSingle();

  if (error) {
    console.error("getProductBySlug", error);
    return null;
  }

  const product = data as Product | null;
  if (!product) return null;

  const visibleUniverses = await getVisibleUniverses();
  if (!visibleUniverses.includes(product.universe)) return null;

  return product;
}

function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const diff = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start;
  return Math.floor(diff / 86_400_000) + 1;
}

export async function getDailyMessage(): Promise<Message | null> {
  return cacheCurto("mensagens-diarias", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("is_active", true)
      .eq("is_daily", true)
      .order("order_index", { ascending: true });

    if (error || !data || data.length === 0) {
      if (error) console.error("getDailyMessage", error);
      return null;
    }

    const idx = dayOfYear(new Date()) % data.length;
    return data[idx] as Message;
  });
}

export async function getMessagesByCategory(category: string): Promise<Message[]> {
  return cacheCurto(`mensagens:${category}`, TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("is_active", true)
      .eq("category", category)
      .order("order_index", { ascending: true });

    if (error) {
      console.error("getMessagesByCategory", error);
      return [];
    }
    return data as Message[];
  });
}

export async function getActiveChallenges(): Promise<Challenge[]> {
  return cacheCurto("desafios", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("challenges")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("getActiveChallenges", error);
      return [];
    }
    return data as Challenge[];
  });
}

export async function getActiveCommunityEvents(): Promise<CommunityEvent[]> {
  return cacheCurto("eventos", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("community_events")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("getActiveCommunityEvents", error);
      return [];
    }
    return data as CommunityEvent[];
  });
}

export async function getRandomMessageByCategory(
  category: string,
): Promise<Message | null> {
  const messages = await getMessagesByCategory(category);
  if (messages.length === 0) return null;
  return messages[Math.floor(Math.random() * messages.length)];
}

async function listarHeroAtivas(): Promise<HeroMessage[]> {
  return cacheCurto("hero-ativas", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("hero_messages").select("*").eq("is_active", true);
    if (error) {
      console.error("listarHeroAtivas", error);
      return [] as HeroMessage[];
    }
    return (data ?? []) as HeroMessage[];
  });
}

export async function getRandomHeroMessage(): Promise<HeroMessage | null> {
  const data = await listarHeroAtivas();
  if (data.length === 0) return null;
  return data[Math.floor(Math.random() * data.length)];
}

/** Endereços (slugs) das leituras da home, para o sitemap. */
export async function getHeroSlugs(): Promise<string[]> {
  return (await listarHeroAtivas()).map((h) => h.slug).filter((s): s is string => !!s);
}

export async function getHeroMessageBySlug(slug: string): Promise<HeroMessage | null> {
  return cacheCurto(`hero:${slug}`, TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("hero_messages")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("getHeroMessageBySlug", error);
      return null;
    }
    return data as HeroMessage | null;
  });
}

export async function getActiveFeelings(): Promise<Feeling[]> {
  return cacheCurto("sentimentos", TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("feelings")
      .select("*")
      .eq("is_active", true)
      .order("category", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("getActiveFeelings", error);
      return [];
    }
    return data as Feeling[];
  });
}

export async function getFeelingBySlug(slug: string): Promise<Feeling | null> {
  return cacheCurto(`sentimento:${slug}`, TTL, async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("feelings")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("getFeelingBySlug", error);
      return null;
    }
    return data as Feeling | null;
  });
}

export async function getRandomOtherFeeling(excludeSlug: string): Promise<Feeling | null> {
  const feelings = await getActiveFeelings();
  const others = feelings.filter((f) => f.slug !== excludeSlug);
  if (others.length === 0) return null;
  return others[Math.floor(Math.random() * others.length)];
}
