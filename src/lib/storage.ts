import type { Level } from "./levels";
import type { GameOutcome } from "./quiz";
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

/** Lê o texto bruto salvo. Nunca lança. */
function readRaw(): string | null {
  try {
    return getStorage()?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/** Converte o texto salvo em dados. Ausente, corrompido ou inválido vira o padrão. */
function parseData(raw: string | null): StoredData {
  if (!raw) return emptyData();
  try {
    const parsed = StoredDataSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyData();
  } catch {
    return emptyData();
  }
}

/** Lê os dados salvos. Nunca lança: dados ausentes, corrompidos ou inválidos viram o padrão. */
export function loadData(): StoredData {
  return parseData(readRaw());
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
  const raw = readRaw();
  if (raw !== snapshotRaw) {
    snapshotRaw = raw;
    snapshot = parseData(raw);
  }
  return snapshot;
}

// --- Consultas ----------------------------------------------------------------------

export function getLevelStats(data: StoredData, level: Level): LevelStats | null {
  return data.levels[level] ?? null;
}

/** Há algo que "Limpar histórico" apagaria (recordes ou resultados salvos)? */
export function hasHistory(data: StoredData): boolean {
  return data.results.length > 0 || Object.keys(data.levels).length > 0;
}

// --- Escritas -----------------------------------------------------------------------

/**
 * Registra uma partida finalizada: conta a partida, atualiza o recorde somente se a
 * nota for estritamente maior e guarda os IDs sorteados (para evitar repeti-los).
 * Na primeira partida do nível, a nota vira o recorde, mas só é anunciada como
 * "novo recorde" se for maior que zero.
 */
export function recordFinishedGame(
  level: Level,
  score: number,
  questionIds: readonly string[],
  now: Date = new Date(),
): { isNewRecord: boolean } {
  const data = loadData();
  const prev = data.levels[level];
  const isNewRecord = score > (prev?.bestScore ?? 0);
  const replaceBest = prev === undefined || isNewRecord;
  data.levels[level] = {
    bestScore: replaceBest ? score : prev.bestScore,
    bestScoreDate: replaceBest ? now.toISOString() : prev.bestScoreDate,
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
  outcome: GameOutcome,
  now: Date = new Date(),
): SavedResult {
  const data = loadData();
  const result: SavedResult = {
    id: newId(),
    nickname,
    level: outcome.level,
    score: outcome.score,
    total: outcome.total,
    date: now.toISOString(),
  };
  data.results = [result, ...data.results].slice(0, MAX_SAVED_RESULTS);
  data.lastNickname = nickname;
  writeData(data);
  return result;
}

/**
 * Apaga recordes e resultados salvos (RF-12). Mantém o último nickname e os IDs da
 * última partida, para que a regra de evitar repetição continue valendo.
 */
export function clearHistory(): void {
  const data = loadData();
  writeData({ ...data, levels: {}, results: [] });
}
