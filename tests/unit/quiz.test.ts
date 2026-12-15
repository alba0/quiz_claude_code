import { describe, expect, it } from "vitest";
import {
  computeScore,
  drawQuestions,
  formatScore,
  getScoreMessage,
  MAX_TRUE,
  MIN_TRUE,
  shuffle,
} from "@/lib/quiz";
import { makeBank, makeQuestion, seededRng } from "./fixtures";

describe("shuffle", () => {
  it("mantém os mesmos elementos e não altera o original", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(input, seededRng(1));
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...out].sort((a, b) => a - b)).toEqual(input);
  });
});

describe("drawQuestions", () => {
  const bank = makeBank();

  it("retorna 10 perguntas únicas do nível escolhido", () => {
    for (let seed = 0; seed < 200; seed++) {
      const qs = drawQuestions(bank, "intermediate", [], seededRng(seed));
      expect(qs).toHaveLength(10);
      expect(new Set(qs.map((q) => q.id)).size).toBe(10);
      expect(qs.every((q) => q.level === "intermediate")).toBe(true);
    }
  });

  it(`sempre tem entre ${MIN_TRUE} e ${MAX_TRUE} respostas Verdadeiro`, () => {
    const seen = new Set<number>();
    for (let seed = 0; seed < 500; seed++) {
      const trues = drawQuestions(bank, "beginner", [], seededRng(seed)).filter(
        (q) => q.answer,
      ).length;
      expect(trues).toBeGreaterThanOrEqual(MIN_TRUE);
      expect(trues).toBeLessThanOrEqual(MAX_TRUE);
      seen.add(trues);
    }
    expect(seen).toEqual(new Set([4, 5, 6]));
  });

  it("evita repetir perguntas da partida anterior quando há perguntas suficientes", () => {
    for (let seed = 0; seed < 100; seed++) {
      const first = drawQuestions(bank, "advanced", [], seededRng(seed));
      const second = drawQuestions(
        bank,
        "advanced",
        first.map((q) => q.id),
        seededRng(seed + 1000),
      );
      const firstIds = new Set(first.map((q) => q.id));
      expect(second.some((q) => firstIds.has(q.id))).toBe(false);
    }
  });

  it("repete perguntas antigas quando o banco não tem novas suficientes", () => {
    const small = makeBank(6, 6); // 12 por nível
    const first = drawQuestions(small, "beginner", [], seededRng(3));
    const second = drawQuestions(
      small,
      "beginner",
      first.map((q) => q.id),
      seededRng(4),
    );
    expect(second).toHaveLength(10);
    expect(new Set(second.map((q) => q.id)).size).toBe(10);
  });

  it("se adapta a bancos pequenos ou desbalanceados", () => {
    const tiny = [
      makeQuestion("beginner", 1, true),
      makeQuestion("beginner", 2, false),
      makeQuestion("beginner", 3, false),
    ];
    expect(drawQuestions(tiny, "beginner", [], seededRng(1))).toHaveLength(3);

    const onlyTrue = makeBank(12, 0);
    const qs = drawQuestions(onlyTrue, "beginner", [], seededRng(1));
    expect(qs).toHaveLength(10);
  });
});

describe("computeScore", () => {
  it("conta 1 ponto por acerto e 0 por erro ou sem resposta", () => {
    const qs = [
      makeQuestion("beginner", 1, true),
      makeQuestion("beginner", 2, false),
      makeQuestion("beginner", 3, true),
    ];
    expect(computeScore(qs, [true, false, true])).toBe(3);
    expect(computeScore(qs, [false, false, null])).toBe(1);
    expect(computeScore(qs, [null, null, null])).toBe(0);
  });
});

describe("getScoreMessage", () => {
  it.each([
    [0, "Bom começo!"],
    [4, "Bom começo!"],
    [5, "Mandou bem!"],
    [7, "Mandou bem!"],
    [8, "Excelente!"],
    [9, "Excelente!"],
    [10, "Perfeito!"],
  ])("nota %i → %s", (score, prefix) => {
    expect(getScoreMessage(score)).toMatch(new RegExp(`^${prefix}`));
  });
});

describe("formatScore", () => {
  it("formata nota e porcentagem", () => {
    expect(formatScore(7)).toBe("7/10 (70%)");
    expect(formatScore(10)).toBe("10/10 (100%)");
  });
});
