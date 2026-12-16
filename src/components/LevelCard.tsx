import Link from "next/link";
import { formatDate } from "@/lib/format";
import { levelNumber, type LevelMeta } from "@/lib/levels";
import { QUESTIONS_PER_GAME } from "@/lib/quiz";
import type { LevelStats } from "@/lib/schema";
import { TrophyIcon } from "./icons";
import { card } from "./ui";

interface LevelCardProps {
  meta: LevelMeta;
  /** `undefined` enquanto o localStorage não foi lido; `null` = nunca jogou. */
  stats: LevelStats | null | undefined;
}

export function LevelCard({ meta, stats }: LevelCardProps) {
  return (
    <li
      className={`${card} relative flex flex-col gap-2 motion-safe:transition-shadow focus-within:shadow-md hover:shadow-md`}
    >
      <p className="text-sm font-semibold text-accent-700">
        Nível {levelNumber(meta.id)} · {meta.tagline}
      </p>
      <h2 className="text-xl font-semibold">
        <Link
          href={`/quiz/${meta.id}/`}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {meta.name}
        </Link>
      </h2>
      <p className="text-muted">{meta.description}</p>
      <p className="mt-1 min-h-6 text-sm">
        {stats ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <TrophyIcon className="size-4 text-accent-600" />
            Melhor nota: {stats.bestScore}/{QUESTIONS_PER_GAME}
            <span className="text-muted">· {formatDate(stats.bestScoreDate)}</span>
          </span>
        ) : stats === null ? (
          <span className="text-muted">Ainda não jogado</span>
        ) : null}
      </p>
    </li>
  );
}
