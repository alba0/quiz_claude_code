"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { LEVEL_META, LEVELS, type Level } from "@/lib/levels";
import { fetchRanking, isRankingEnabled, type RankingResult } from "@/lib/ranking";
import { AlertIcon } from "./icons";
import { buttonSecondary, card, cardShell } from "./ui";

export function RankingClient({ initialLevel = "beginner" }: { initialLevel?: Level }) {
  const enabled = isRankingEnabled();
  const [level, setLevel] = useState<Level>(initialLevel);
  // Guarda o nível junto do resultado: enquanto não bate com o nível escolhido, está carregando.
  const [loaded, setLoaded] = useState<{ level: Level; result: RankingResult } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void fetchRanking(level).then((result) => {
      if (active) setLoaded({ level, result });
    });
    return () => {
      active = false;
    };
  }, [enabled, level, reloadKey]);

  if (!enabled) {
    return <p className={card}>O ranking global não está disponível no momento.</p>;
  }

  const result = loaded?.level === level ? loaded.result : null;

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Nível" className="flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={l === level}
            onClick={() => setLevel(l)}
            className={`${buttonSecondary} aria-pressed:border-accent-600 aria-pressed:bg-accent-600 aria-pressed:text-white`}
          >
            {LEVEL_META[l].name}
          </button>
        ))}
      </div>

      <div aria-live="polite" aria-busy={result === null}>
        {result === null && <p className="text-muted">Carregando…</p>}

        {result?.ok === false && (
          <div className={`${card} flex flex-col items-start gap-3`}>
            <p className="flex items-center gap-1.5 font-medium text-red-800">
              <AlertIcon className="size-4 shrink-0" />
              Não foi possível carregar o ranking.
            </p>
            <button
              type="button"
              className={buttonSecondary}
              onClick={() => {
                setLoaded(null);
                setReloadKey((k) => k + 1);
              }}
            >
              Tentar de novo
            </button>
          </div>
        )}

        {result?.ok && result.entries.length === 0 && (
          <p className={card}>
            Ninguém publicou uma nota no nível {LEVEL_META[level].name} ainda. Seja a primeira
            pessoa!
          </p>
        )}

        {result?.ok && result.entries.length > 0 && (
          <ol
            className={`${cardShell} divide-y divide-black/5`}
            aria-label={`Ranking ${LEVEL_META[level].name}`}
          >
            {result.entries.map((e, i) => (
              <li
                key={`${e.nickname}-${e.created_at}`}
                className="flex items-baseline gap-4 px-5 py-3"
              >
                <span className="w-6 shrink-0 text-right font-bold text-accent-700 tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 font-semibold break-words">{e.nickname}</span>
                <span className="flex gap-3 text-sm text-muted">
                  <span className="font-semibold text-ink tabular-nums">
                    {e.score}/{e.total}
                  </span>
                  <time dateTime={e.created_at}>{formatDate(e.created_at)}</time>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
