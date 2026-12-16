"use client";

import Link from "next/link";
import { useState } from "react";
import { LEVEL_META, LEVELS } from "@/lib/levels";
import { isRankingEnabled } from "@/lib/ranking";
import { clearHistory, getLevelStats, hasHistory, HOME_RESULTS_LIMIT } from "@/lib/storage";
import { useStoredData } from "@/lib/useStoredData";
import { ConfirmDialog } from "./ConfirmDialog";
import { LevelCard } from "./LevelCard";
import { SavedResultsList } from "./SavedResultsList";
import { buttonGhost, cardShell, textLink } from "./ui";

export function HomeClient() {
  const data = useStoredData();
  const [confirmClear, setConfirmClear] = useState(false);
  const results = data?.results.slice(0, HOME_RESULTS_LIMIT) ?? [];
  const showClear = data !== null && hasHistory(data);

  return (
    <>
      <section aria-labelledby="levels-heading">
        <h2 id="levels-heading" className="sr-only">
          Escolha um nível
        </h2>
        {/* Os níveis são uma trilha: a linha vertical liga os números das etapas. */}
        <ol
          className={`${cardShell} relative divide-y divide-black/5 overflow-hidden before:absolute before:top-10 before:bottom-10 before:left-[calc(1.25rem+1.125rem-1px)] before:w-0.5 before:bg-accent-100 sm:before:left-[calc(1.5rem+1.125rem-1px)]`}
        >
          {LEVELS.map((level) => (
            <LevelCard
              key={level}
              meta={LEVEL_META[level]}
              stats={data ? getLevelStats(data, level) : undefined}
            />
          ))}
        </ol>
        {isRankingEnabled() && (
          <p className="mt-4">
            <Link href="/ranking/" className={textLink}>
              Ver o ranking global
            </Link>
          </p>
        )}
      </section>

      {results.length > 0 && (
        <section aria-labelledby="saved-heading" className="mt-10">
          <h2 id="saved-heading" className="mb-3 text-xl font-bold">
            Resultados salvos
          </h2>
          <SavedResultsList results={results} />
        </section>
      )}

      {showClear && (
        <div className="mt-4">
          <button
            type="button"
            className={`${buttonGhost} -ml-5 text-sm`}
            onClick={() => setConfirmClear(true)}
          >
            Limpar histórico
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Limpar histórico?"
        message="Os recordes e os resultados salvos neste navegador serão apagados."
        confirmLabel="Limpar"
        onConfirm={() => {
          clearHistory();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}
