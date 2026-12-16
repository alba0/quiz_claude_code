import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Level } from "./levels";
import type { GameOutcome } from "./quiz";
import { LevelSchema } from "./schema";
import { getSupabase } from "./supabase";

export const RANKING_LIMIT = 10;

export const RankingEntrySchema = z.object({
  nickname: z.string(),
  level: LevelSchema,
  score: z.number().int().min(0),
  total: z.number().int().positive(),
  created_at: z.string(),
});

export type RankingEntry = z.infer<typeof RankingEntrySchema>;

export type RankingResult = { ok: true; entries: RankingEntry[] } | { ok: false };

/** O ranking só existe quando as variáveis do Supabase estão definidas no build. */
export function isRankingEnabled(client: SupabaseClient | null = getSupabase()): boolean {
  return client !== null;
}

/**
 * Melhores notas do nível (uma por nickname), da maior para a menor; no empate,
 * quem chegou primeiro. Nunca lança: falha de rede ou dado inválido vira `{ ok: false }`.
 */
export async function fetchRanking(
  level: Level,
  client: SupabaseClient | null = getSupabase(),
): Promise<RankingResult> {
  if (!client) return { ok: false };
  try {
    const { data, error } = await client
      .from("leaderboard")
      .select("nickname, level, score, total, created_at")
      .eq("level", level)
      .order("score", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(RANKING_LIMIT);
    if (error) return { ok: false };
    const parsed = z.array(RankingEntrySchema).safeParse(data);
    return parsed.success ? { ok: true, entries: parsed.data } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** Publica a nota no ranking global (nickname já validado). Nunca lança. */
export async function submitScore(
  nickname: string,
  outcome: GameOutcome,
  client: SupabaseClient | null = getSupabase(),
): Promise<boolean> {
  if (!client) return false;
  try {
    const { error } = await client.from("scores").insert({
      nickname,
      level: outcome.level,
      score: outcome.score,
      total: outcome.total,
    });
    return !error;
  } catch {
    return false;
  }
}
