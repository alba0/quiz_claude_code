export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="text-sm font-medium text-muted">
        Pergunta {current} de {total}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso da partida"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Pergunta ${current} de ${total}`}
        className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"
      >
        <div
          className="h-full rounded-full bg-accent-500 motion-safe:transition-[width] motion-safe:duration-300"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
