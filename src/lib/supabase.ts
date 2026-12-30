export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return {
    url: url.replace(/\/$/, ""),
    anonKey,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function getDataSourceMode(): "supabase" | "local-json" {
  return isSupabaseConfigured() ? "supabase" : "local-json";
}

export async function supabaseRest<T>(
  path: string,
  init?: RequestInit & { useServiceRole?: boolean; revalidate?: number }
): Promise<T | null> {
  const config = getSupabaseConfig();
  if (!config) return null;

  const { useServiceRole, revalidate, ...fetchInit } = init ?? {};
  const key =
    useServiceRole && config.serviceRoleKey
      ? config.serviceRoleKey
      : config.anonKey;

  const cacheOptions: RequestInit =
    typeof revalidate === "number"
      ? { next: { revalidate } }
      : { cache: "no-store" };

  try {
    const res = await fetch(`${config.url}/rest/v1/${path}`, {
      ...fetchInit,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(fetchInit.headers ?? {}),
      },
      ...cacheOptions,
    });

    if (!res.ok) {
      console.warn(`[Supabase REST] ${res.status} on ${path}`);
      return null;
    }

    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch (err) {
    console.warn(`[Supabase REST] Fallback triggered for ${path}:`, err);
    return null;
  }
}

/**
 * Lightweight live connectivity check for GET /api/health.
 */
export async function probeSupabaseHealth(): Promise<{
  configured: boolean;
  reachable: boolean;
  statusCode?: number;
}> {
  const config = getSupabaseConfig();
  if (!config) return { configured: false, reachable: false };

  try {
    const res = await fetch(`${config.url}/rest/v1/properties?select=slug&limit=1`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
      },
      cache: "no-store",
    });
    return { configured: true, reachable: res.ok, statusCode: res.status };
  } catch {
    return { configured: true, reachable: false };
  }
}
