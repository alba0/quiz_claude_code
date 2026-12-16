import { describe, expect, it } from "vitest";
import bank from "@/data/questions.json";
import { LEVEL_META, LEVELS } from "@/lib/levels";
import { QUESTIONS_PER_GAME, MAX_TRUE, MIN_TRUE } from "@/lib/quiz";
import { QuestionSchema } from "@/lib/schema";

/**
 * Regras de volume/distribuição (PRD §9.1) só valem com o banco completo.
 * Ative definindo FULL_BANK = true quando as 90 perguntas estiverem prontas.
 */
const FULL_BANK = true;
const PER_LEVEL = 30;
const MIN_PER_TOPIC = 3;

/** Conta frases: divide após . ! ? seguidos de espaço e de uma letra maiúscula. */
function countSentences(text: string): number {
  return text.split(/(?<=[.!?])\s+(?=[\p{Lu}])/u).filter(Boolean).length;
}

describe("banco de perguntas", () => {
  it("todas as perguntas passam no schema", () => {
    const errors = (bank as unknown[]).flatMap((q, i) => {
      const r = QuestionSchema.safeParse(q);
      return r.success
        ? []
        : [
            `#${i} ${(q as { id?: string }).id ?? "?"}: ${r.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ")}`,
          ];
    });
    expect(errors).toEqual([]);
  });

  it("IDs são únicos", () => {
    const ids = bank.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("afirmações não se repetem", () => {
    const s = bank.map((q) => q.statement.trim().toLowerCase());
    expect(s.filter((x, i) => s.indexOf(x) !== i)).toEqual([]);
  });

  it("explicações têm de 2 a 4 frases (PRD §9.2)", () => {
    const bad = bank
      .filter((q) => {
        const n = countSentences(q.explanation);
        return n < 2 || n > 4;
      })
      .map((q) => q.id);
    expect(bad).toEqual([]);
  });

  it("todo nível tem perguntas", () => {
    for (const level of LEVELS) {
      expect(bank.filter((q) => q.level === level).length).toBeGreaterThan(0);
    }
  });

  describe.runIf(FULL_BANK)("banco completo", () => {
    it.each(LEVELS)(`%s tem ${PER_LEVEL} perguntas`, (level) => {
      expect(bank.filter((q) => q.level === level)).toHaveLength(PER_LEVEL);
    });

    it.each(LEVELS)("%s tem entre 40% e 60% de verdadeiras", (level) => {
      const qs = bank.filter((q) => q.level === level);
      const ratio = qs.filter((q) => q.answer).length / qs.length;
      expect(ratio).toBeGreaterThanOrEqual(0.4);
      expect(ratio).toBeLessThanOrEqual(0.6);
    });

    it.each(LEVELS)("%s tem V e F suficientes para o balanceamento", (level) => {
      const qs = bank.filter((q) => q.level === level);
      expect(qs.filter((q) => q.answer).length).toBeGreaterThanOrEqual(MAX_TRUE);
      expect(qs.filter((q) => !q.answer).length).toBeGreaterThanOrEqual(
        QUESTIONS_PER_GAME - MIN_TRUE,
      );
    });

    it.each(LEVELS)(`%s cobre cada subtema com pelo menos ${MIN_PER_TOPIC} perguntas`, (level) => {
      const counts = Object.fromEntries(
        LEVEL_META[level].topics.map((t) => [
          t.slug,
          bank.filter((q) => q.level === level && q.topic === t.slug).length,
        ]),
      );
      const missing = Object.entries(counts).filter(([, n]) => n < MIN_PER_TOPIC);
      expect(missing).toEqual([]);
    });
  });
});
