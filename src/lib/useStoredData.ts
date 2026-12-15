"use client";

import { useSyncExternalStore } from "react";
import type { StoredData } from "./schema";
import { getSnapshot, subscribe } from "./storage";

const getServerSnapshot = () => null;

/**
 * Dados do localStorage. Retorna `null` no servidor e durante a hidratação,
 * evitando hydration mismatch (PRD §11.2).
 */
export function useStoredData(): StoredData | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
