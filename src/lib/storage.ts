import type { Level } from "./levels";
import { QUESTIONS_PER_GAME } from "./quiz";
import { StoredDataSchema, type LevelStats, type SavedResult, type StoredData } from "./schema";

export const STORAGE_KEY = "cc-quiz:v1";
export const MAX_SAVED_RESULTS = 50;
export const HOME_RESULTS_LIMIT = 10;

export function emptyData(): StoredData {
  return { levels: {}, lastQuestionIds: {}, lastNickname: null, results: [] };
}

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Acesso ao localStorage pode lançar (ex.: cookies bloqueados).
    return null;
  }
}

/** Lê os dados salvos. Nunca lança: dados ausentes, corrompidos ou inválidos viram o padrão. */
export function loadData(): StoredData {
  try {
    const raw = getStorage()?.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = StoredDataSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyData();
  } catch {
    return emptyData();
  }
}

/** Grava os dados. Retorna false se o armazenamento não estiver disponível. */
function writeData(data: StoredData): boolean {
  let ok = false;
  try {
    const storage = getStorage();
    if (storage) {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
      ok = true;
    }
  } catch {
    ok = false;
  }
  notify();
  return ok;
}

// --- Assinatura para useSyncExternalStore -------------------------------------------

const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

let snapshotRaw: string | null | undefined;
let snapshot: StoredData = emptyData();

/** Snapshot estável (mesma referência enquanto o conteúdo salvo não muda). */
export function getSnapshot(): StoredData {
  let raw: string | null = null;
  try {
    raw = getStorage()?.getItem(STORAGE_KEY) ?? null;
  } catch {
    raw = null;
  }
  if (raw !== snapshotRaw) {
    snapshotRaw = raw;
    snapshot = loadData();
  }
  return snapshot;
}

export function getLevelStats(data: StoredData, level: Level): LevelStats | null {
  return data.levels[level] ?? null;
}

/**
 * Registra uma partida finalizada: conta a partida, atualiza o recorde somente se a
 * nota for estritamente maior e guarda os IDs sorteados (para evitar repeti-los).
 */
export function recordFinishedGame(
  level: Level,
  score: number,
  questionIds: readonly string[],
  now: Date = new Date(),
): { isNewRecord: boolean } {
  const data = loadData();
  const prev = data.levels[level];
  const isNewRecord = prev === undefined || score > prev.bestScore;
  data.levels[level] = {
    bestScore: isNewRecord ? score : prev.bestScore,
    bestScoreDate: isNewRecord ? now.toISOString() : prev.bestScoreDate,
    plays: (prev?.plays ?? 0) + 1,
  };
  data.lastQuestionIds[level] = [...questionIds];
  writeData(data);
  return { isNewRecord };
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Salva um resultado com nickname (já validado). Mantém no máximo MAX_SAVED_RESULTS,
 * do mais recente para o mais antigo, e lembra o nickname.
 */
export function saveResult(
  nickname: string,
  level: Level,
  score: number,
  now: Date = new Date(),
): SavedResult {
  const data = loadData();
  const result: SavedResult = {
    id: newId(),
    nickname,
    level,
    score,
    total: QUESTIONS_PER_GAME,
    date: now.toISOString(),
  };
  data.results = [result, ...data.results].slice(0, MAX_SAVED_RESULTS);
  data.lastNickname = nickname;
  writeData(data);
  return result;
}

/** Apaga recordes e resultados salvos (mantém o último nickname). */
export function clearHistory(): void {
  const data = loadData();
  writeData({ ...emptyData(), lastNickname: data.lastNickname });
}
