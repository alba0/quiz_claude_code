"use client";

import { useState } from "react";
import { LEVEL_META, LEVELS } from "@/lib/levels";
import { clearHistory, HOME_RESULTS_LIMIT } from "@/lib/storage";
import { useStoredData } from "@/lib/useStoredData";
import { ConfirmDialog } from "./ConfirmDialog";
import { LevelCard } from "./LevelCard";
import { SavedResultsList } from "./SavedResultsList";
import { buttonGhost } from "./ui";

export function HomeClient() {
  const data = useStoredData();
  const [confirmClear, setConfirmClear] = useState(false);
  const results = data?.results.slice(0, HOME_RESULTS_LIMIT) ?? [];
  const hasHistory = !!data && (data.results.length > 0 || Object.keys(data.levels).length > 0);

  return (
    <>
      <section aria-labelledby="levels-heading">
        <h2 id="levels-heading" className="sr-only">
          Escolha um nível
        </h2>
        <ul className="flex flex-col gap-4">
          {LEVELS.map((level, i) => (
            <LevelCard
              key={level}
              meta={LEVEL_META[level]}
              index={i}
              stats={data ? (data.levels[level] ?? null) : undefined}
            />
          ))}
        </ul>
      </section>

      {results.length > 0 && (
        <section aria-labelledby="saved-heading" className="mt-10">
          <h2 id="saved-heading" className="mb-3 text-xl font-semibold">
            Resultados salvos
          </h2>
          <SavedResultsList results={results} />
        </section>
      )}

      {hasHistory && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className={`${buttonGhost} text-sm`}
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
