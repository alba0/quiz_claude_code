/** Um segmento por pergunta: o progresso também mostra quantas faltam. */
export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="text-sm font-medium text-muted tabular-nums">
        Pergunta {current} de {total}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso da partida"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Pergunta ${current} de ${total}`}
        className="mt-2 flex gap-1"
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${
              i < current - 1
                ? "bg-accent-600"
                : i === current - 1
                  ? "bg-accent-500"
                  : "bg-black/10"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
