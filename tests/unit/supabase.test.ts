import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("readSupabaseConfig", () => {
  it("retorna null quando falta a URL ou a chave", async () => {
    const { readSupabaseConfig } = await import("@/lib/supabase");
    expect(readSupabaseConfig("", "chave")).toBeNull();
    expect(readSupabaseConfig("https://x.supabase.co", "")).toBeNull();
    expect(readSupabaseConfig(undefined, undefined)).toBeNull();
  });

  it("remove barras finais da URL", async () => {
    const { readSupabaseConfig } = await import("@/lib/supabase");
    expect(readSupabaseConfig("https://x.supabase.co/", "chave")).toEqual({
      url: "https://x.supabase.co",
      anonKey: "chave",
    });
  });
});

describe("getSupabase", () => {
  it("retorna null sem variáveis de ambiente", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const { getSupabase } = await import("@/lib/supabase");
    expect(getSupabase()).toBeNull();
  });

  it("cria o cliente uma única vez quando as variáveis existem", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "chave-de-teste");
    const { getSupabase } = await import("@/lib/supabase");
    const a = getSupabase();
    expect(a).not.toBeNull();
    expect(getSupabase()).toBe(a);
  });
});
