import Link from "next/link";
import { formatDate } from "@/lib/format";
import { levelNumber, type LevelMeta } from "@/lib/levels";
import { QUESTIONS_PER_GAME } from "@/lib/quiz";
import type { LevelStats } from "@/lib/schema";
import { TrophyIcon } from "./icons";

interface LevelCardProps {
  meta: LevelMeta;
  /** `undefined` enquanto o localStorage não foi lido; `null` = nunca jogou. */
  stats: LevelStats | null | undefined;
}

/** Uma etapa da trilha de níveis (a lista numerada fica em `HomeClient`). */
export function LevelCard({ meta, stats }: LevelCardProps) {
  return (
    <li className="group relative flex gap-4 px-5 py-5 hover:bg-accent-50/60 sm:px-6">
      <span
        aria-hidden="true"
        className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-accent-600 bg-white text-base font-extrabold text-accent-700 group-hover:bg-accent-600 group-hover:text-white"
      >
        {levelNumber(meta.id)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-xl font-bold">
            <Link
              href={`/quiz/${meta.id}/`}
              className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-accent-600"
            >
              {meta.name}
            </Link>
          </h2>
          <p className="min-h-6 text-sm">
            {stats ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <TrophyIcon className="size-4 text-accent-600" />
                Melhor nota: {stats.bestScore}/{QUESTIONS_PER_GAME}
                <span className="sr-only">, em {formatDate(stats.bestScoreDate)}</span>
              </span>
            ) : stats === null ? (
              <span className="text-muted">Ainda não jogado</span>
            ) : null}
          </p>
        </div>
        <p className="mt-0.5 font-medium text-accent-700">{meta.tagline}</p>
        <p className="mt-1 text-muted">{meta.description}</p>
      </div>
    </li>
  );
}
