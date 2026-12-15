import type { Level } from "@/lib/levels";
import { ID_PREFIX, LEVEL_META } from "@/lib/levels";
import type { Question } from "@/lib/schema";

export function makeQuestion(level: Level, n: number, answer: boolean): Question {
  return {
    id: `${ID_PREFIX[level]}-${String(n).padStart(3, "0")}`,
    level,
    topic: LEVEL_META[level].topics[0]!.slug,
    statement: `Afirmação de teste número ${n} do nível ${level}.`,
    answer,
    explanation:
      "Explicação de teste com tamanho suficiente para passar na validação do schema do banco.",
    sourceUrl: "https://code.claude.com/docs/en/overview",
    lastVerified: "2026-12-15",
  };
}

/** Banco sintético: `trues` verdadeiras e `falses` falsas por nível. */
export function makeBank(trues = 15, falses = 15): Question[] {
  const bank: Question[] = [];
  for (const level of ["beginner", "intermediate", "advanced"] as const) {
    let n = 1;
    for (let i = 0; i < trues; i++) bank.push(makeQuestion(level, n++, true));
    for (let i = 0; i < falses; i++) bank.push(makeQuestion(level, n++, false));
  }
  return bank;
}

/** RNG determinístico (mulberry32). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
