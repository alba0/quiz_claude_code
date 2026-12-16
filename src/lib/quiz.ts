import type { Level } from "./levels";
import type { Question } from "./schema";

export const QUESTIONS_PER_GAME = 10;
export const MIN_TRUE = 4;
export const MAX_TRUE = 6;

export type Rng = () => number;

/** Resultado de uma partida finalizada. */
export interface GameOutcome {
  level: Level;
  score: number;
  total: number;
}

/** Fisher–Yates; devolve uma cópia embaralhada. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/** Embaralha priorizando itens que não estavam na partida anterior. */
function freshFirst(pool: readonly Question[], lastIds: ReadonlySet<string>, rng: Rng): Question[] {
  const fresh = pool.filter((q) => !lastIds.has(q.id));
  const repeated = pool.filter((q) => lastIds.has(q.id));
  return [...shuffle(fresh, rng), ...shuffle(repeated, rng)];
}

function randomInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/**
 * Sorteia as perguntas de uma partida: únicas, do nível escolhido, com entre
 * MIN_TRUE e MAX_TRUE respostas "Verdadeiro" (quando o banco permite) e evitando,
 * quando possível, as perguntas da partida anterior.
 */
export function drawQuestions(
  bank: readonly Question[],
  level: Level,
  lastIds: readonly string[] = [],
  rng: Rng = Math.random,
): Question[] {
  const ofLevel = bank.filter((q) => q.level === level);
  const n = Math.min(QUESTIONS_PER_GAME, ofLevel.length);
  const last = new Set(lastIds);
  const trues = freshFirst(
    ofLevel.filter((q) => q.answer),
    last,
    rng,
  );
  const falses = freshFirst(
    ofLevel.filter((q) => !q.answer),
    last,
    rng,
  );

  // Faixa de "verdadeiras" possível dado o tamanho de cada pool.
  const minPossibleTrue = Math.max(n - falses.length, 0);
  const maxPossibleTrue = Math.min(trues.length, n);
  const clamp = (x: number) => Math.min(Math.max(x, minPossibleTrue), maxPossibleTrue);
  const nTrue = randomInt(clamp(MIN_TRUE), clamp(MAX_TRUE), rng);

  return shuffle([...trues.slice(0, nTrue), ...falses.slice(0, n - nTrue)], rng);
}

export function computeScore(
  questions: readonly Question[],
  answers: readonly (boolean | null)[],
): number {
  return questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);
}

/** Faixas de mensagem em proporção de acertos (8/10 e 5/10 numa partida padrão). */
const EXCELLENT_RATIO = 0.8;
const GOOD_RATIO = 0.5;

export function getScoreMessage(score: number, total: number = QUESTIONS_PER_GAME): string {
  const ratio = score / total;
  if (score >= total) return "Perfeito! Que tal tentar o próximo nível?";
  if (ratio >= EXCELLENT_RATIO) return "Excelente! Você conhece bem o Claude Code.";
  if (ratio >= GOOD_RATIO) return "Mandou bem! Revise os erros para fechar as lacunas.";
  return "Bom começo! Confira as explicações abaixo e tente de novo.";
}

export function formatScore(score: number, total: number = QUESTIONS_PER_GAME): string {
  return `${score}/${total} (${Math.round((score / total) * 100)}%)`;
}

export function answerLabel(value: boolean): string {
  return value ? "Verdadeiro" : "Falso";
}
