import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente do Supabase para o navegador.
 *
 * O site é um export estático: as variáveis `NEXT_PUBLIC_*` são embutidas no
 * bundle durante o `next build`. Por isso, use só a chave `anon`/`publishable`
 * e proteja as tabelas com RLS. Nunca use a `service_role` aqui.
 *
 * Os acessos a `process.env` precisam ser literais para o Next fazer o inline.
 */
export function readSupabaseConfig(
  url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
): { url: string; anonKey: string } | null {
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ""), anonKey };
}

let client: SupabaseClient | null | undefined;

/**
 * Devolve o cliente (criado uma única vez) ou `null` se as variáveis de
 * ambiente não estiverem definidas. Nunca lança erro, para o build e o CI
 * funcionarem sem as credenciais.
 */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const config = readSupabaseConfig();
  client = config
    ? createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
      })
    : null;
  return client;
}
