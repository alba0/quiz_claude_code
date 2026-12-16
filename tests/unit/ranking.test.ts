import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { fetchRanking, isRankingEnabled, RANKING_LIMIT, submitScore } from "@/lib/ranking";

type Response = { data?: unknown; error: unknown };

/** Imita a cadeia `from().select().eq().order().order().limit()` e `from().insert()`. */
function fakeClient(response: Response | Error) {
  const settle = () =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response);
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(settle),
    insert: vi.fn(settle),
  };
  const client = { from: vi.fn(() => builder) };
  return { client: client as unknown as SupabaseClient, builder, from: client.from };
}

const entry = {
  nickname: "Ana",
  level: "beginner",
  score: 9,
  total: 10,
  created_at: "2026-12-15T12:00:00Z",
};

describe("isRankingEnabled", () => {
  it("depende de existir cliente", () => {
    expect(isRankingEnabled(null)).toBe(false);
    expect(isRankingEnabled(fakeClient({ error: null }).client)).toBe(true);
  });
});

describe("fetchRanking", () => {
  it("consulta o leaderboard do nível, ordenado e limitado", async () => {
    const { client, builder, from } = fakeClient({ data: [entry], error: null });
    await expect(fetchRanking("beginner", client)).resolves.toEqual({
      ok: true,
      entries: [entry],
    });
    expect(from).toHaveBeenCalledWith("leaderboard");
    expect(builder.eq).toHaveBeenCalledWith("level", "beginner");
    expect(builder.order).toHaveBeenNthCalledWith(1, "score", { ascending: false });
    expect(builder.order).toHaveBeenNthCalledWith(2, "created_at", { ascending: true });
    expect(builder.limit).toHaveBeenCalledWith(RANKING_LIMIT);
  });

  it("nunca lança: sem cliente, erro, exceção ou dado inválido viram ok: false", async () => {
    await expect(fetchRanking("beginner", null)).resolves.toEqual({ ok: false });
    const withError = fakeClient({ data: null, error: { message: "x" } }).client;
    await expect(fetchRanking("beginner", withError)).resolves.toEqual({ ok: false });
    const throwing = fakeClient(new Error("rede")).client;
    await expect(fetchRanking("beginner", throwing)).resolves.toEqual({ ok: false });
    const invalid = fakeClient({ data: [{ ...entry, level: "expert" }], error: null }).client;
    await expect(fetchRanking("beginner", invalid)).resolves.toEqual({ ok: false });
  });
});

describe("submitScore", () => {
  const outcome = { level: "advanced", score: 8, total: 10 } as const;

  it("insere nickname, nível e nota em scores", async () => {
    const { client, builder, from } = fakeClient({ error: null });
    await expect(submitScore("Ana", outcome, client)).resolves.toBe(true);
    expect(from).toHaveBeenCalledWith("scores");
    expect(builder.insert).toHaveBeenCalledWith({
      nickname: "Ana",
      level: "advanced",
      score: 8,
      total: 10,
    });
  });

  it("nunca lança: sem cliente, erro ou exceção viram false", async () => {
    await expect(submitScore("Ana", outcome, null)).resolves.toBe(false);
    const withError = fakeClient({ error: { message: "x" } }).client;
    await expect(submitScore("Ana", outcome, withError)).resolves.toBe(false);
    const throwing = fakeClient(new Error("rede")).client;
    await expect(submitScore("Ana", outcome, throwing)).resolves.toBe(false);
  });
});
