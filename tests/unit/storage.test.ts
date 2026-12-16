import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearHistory,
  getLevelStats,
  getSnapshot,
  hasHistory,
  loadData,
  MAX_SAVED_RESULTS,
  recordFinishedGame,
  saveResult,
  STORAGE_KEY,
} from "@/lib/storage";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("loadData", () => {
  it("retorna o padrão quando não há dados", () => {
    expect(loadData()).toEqual({
      levels: {},
      lastQuestionIds: {},
      lastNickname: null,
      results: [],
    });
  });

  it("tolera JSON corrompido", () => {
    localStorage.setItem(STORAGE_KEY, "{não é json");
    expect(loadData().results).toEqual([]);
  });

  it("tolera dados com formato inválido", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ levels: "x", results: 3 }));
    expect(loadData().levels).toEqual({});
  });

  it("tolera localStorage indisponível", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() => loadData()).not.toThrow();
    expect(() => recordFinishedGame("beginner", 5, [])).not.toThrow();
    expect(() => saveResult("Ana", { level: "beginner", score: 5, total: 10 })).not.toThrow();
    expect(() => clearHistory()).not.toThrow();
  });
});

describe("recordFinishedGame", () => {
  it("cria o recorde na primeira partida e conta partidas", () => {
    expect(recordFinishedGame("beginner", 6, ["beg-001"]).isNewRecord).toBe(true);
    expect(recordFinishedGame("beginner", 3, ["beg-002"]).isNewRecord).toBe(false);
    const stats = loadData().levels.beginner;
    expect(stats?.bestScore).toBe(6);
    expect(stats?.plays).toBe(2);
  });

  it("atualiza o recorde somente se a nota for estritamente maior", () => {
    const t1 = new Date("2026-01-01T10:00:00Z");
    const t2 = new Date("2026-01-02T10:00:00Z");
    const t3 = new Date("2026-01-03T10:00:00Z");
    recordFinishedGame("advanced", 7, [], t1);
    expect(recordFinishedGame("advanced", 7, [], t2).isNewRecord).toBe(false);
    expect(loadData().levels.advanced?.bestScoreDate).toBe(t1.toISOString());
    expect(recordFinishedGame("advanced", 8, [], t3).isNewRecord).toBe(true);
    expect(loadData().levels.advanced).toEqual({
      bestScore: 8,
      bestScoreDate: t3.toISOString(),
      plays: 3,
    });
  });

  it("primeira partida com nota 0 vira o recorde, mas não é anunciada como novo recorde", () => {
    expect(recordFinishedGame("beginner", 0, []).isNewRecord).toBe(false);
    expect(loadData().levels.beginner).toMatchObject({ bestScore: 0, plays: 1 });
    expect(recordFinishedGame("beginner", 1, []).isNewRecord).toBe(true);
  });

  it("guarda os IDs da última partida por nível", () => {
    recordFinishedGame("intermediate", 5, ["int-001", "int-002"]);
    expect(loadData().lastQuestionIds.intermediate).toEqual(["int-001", "int-002"]);
    expect(loadData().lastQuestionIds.beginner).toBeUndefined();
  });
});

describe("saveResult", () => {
  it("salva o resultado mais recente primeiro e lembra o nickname", () => {
    saveResult("Ana", { level: "beginner", score: 5, total: 10 }, new Date("2026-01-01T00:00:00Z"));
    const r = saveResult(
      "Bia",
      { level: "advanced", score: 9, total: 10 },
      new Date("2026-01-02T00:00:00Z"),
    );
    const data = loadData();
    expect(data.results.map((x) => x.nickname)).toEqual(["Bia", "Ana"]);
    expect(data.results[0]).toEqual(r);
    expect(r).toMatchObject({ level: "advanced", score: 9, total: 10 });
    expect(data.lastNickname).toBe("Bia");
  });

  it(`mantém no máximo ${MAX_SAVED_RESULTS} resultados, descartando os mais antigos`, () => {
    for (let i = 0; i < MAX_SAVED_RESULTS + 5; i++)
      saveResult(`n${i}`, { level: "beginner", score: i % 11, total: 10 });
    const { results } = loadData();
    expect(results).toHaveLength(MAX_SAVED_RESULTS);
    expect(results[0]?.nickname).toBe(`n${MAX_SAVED_RESULTS + 4}`);
    expect(results.at(-1)?.nickname).toBe("n5");
  });

  it("gera IDs únicos", () => {
    const a = saveResult("Ana", { level: "beginner", score: 1, total: 10 });
    const b = saveResult("Ana", { level: "beginner", score: 1, total: 10 });
    expect(a.id).not.toBe(b.id);
  });
});

describe("clearHistory", () => {
  it("apaga recordes e resultados", () => {
    recordFinishedGame("beginner", 5, ["beg-001"]);
    saveResult("Ana", { level: "beginner", score: 5, total: 10 });
    clearHistory();
    const data = loadData();
    expect(data.levels).toEqual({});
    expect(data.results).toEqual([]);
    // Os IDs da última partida continuam valendo para evitar repetição.
    expect(data.lastQuestionIds).toEqual({ beginner: ["beg-001"] });
  });

  it("mantém o último nickname", () => {
    saveResult("Ana", { level: "beginner", score: 5, total: 10 });
    clearHistory();
    expect(loadData().lastNickname).toBe("Ana");
  });
});

describe("saveResult com total diferente do padrão", () => {
  it("grava o total da partida", () => {
    expect(saveResult("Ana", { level: "beginner", score: 2, total: 3 }).total).toBe(3);
  });
});

describe("consultas", () => {
  it("getLevelStats devolve null quando o nível nunca foi jogado", () => {
    expect(getLevelStats(loadData(), "beginner")).toBeNull();
    recordFinishedGame("beginner", 4, []);
    expect(getLevelStats(loadData(), "beginner")).toMatchObject({ bestScore: 4, plays: 1 });
  });

  it("hasHistory considera recordes e resultados", () => {
    expect(hasHistory(loadData())).toBe(false);
    recordFinishedGame("beginner", 4, []);
    expect(hasHistory(loadData())).toBe(true);
    clearHistory();
    expect(hasHistory(loadData())).toBe(false);
    saveResult("Ana", { level: "beginner", score: 4, total: 10 });
    expect(hasHistory(loadData())).toBe(true);
  });

  it("getSnapshot mantém a mesma referência enquanto os dados não mudam", () => {
    const a = getSnapshot();
    expect(getSnapshot()).toBe(a);
    recordFinishedGame("beginner", 4, []);
    const b = getSnapshot();
    expect(b).not.toBe(a);
    expect(b.levels.beginner?.bestScore).toBe(4);
    expect(getSnapshot()).toBe(b);
  });
});
