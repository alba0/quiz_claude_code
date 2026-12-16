import Link from "next/link";
import { LEVEL_META, nextLevel } from "@/lib/levels";
import { formatScore, getScoreMessage, type GameOutcome } from "@/lib/quiz";
import { TrophyIcon } from "./icons";
import { buttonPrimary, card } from "./ui";

interface ScoreSummaryProps {
  outcome: GameOutcome;
  isNewRecord: boolean;
}

export function ScoreSummary({ outcome, isNewRecord }: ScoreSummaryProps) {
  const { level, score, total } = outcome;
  const upNext = score === total ? nextLevel(level) : null;
  return (
    <section className={`${card} text-center`} aria-labelledby="score-heading">
      <h1
        id="score-heading"
        className="text-sm font-semibold uppercase tracking-wide text-accent-700"
      >
        Resultado · Nível {LEVEL_META[level].name}
      </h1>
      <p className="mt-2 text-5xl font-bold tracking-tight">
        <span className="sr-only">Sua nota: </span>
        {formatScore(score, total)}
      </p>
      <p className="mt-3 text-lg text-ink">{getScoreMessage(score, total)}</p>
      {isNewRecord && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent-100 px-4 py-1.5 font-semibold text-accent-800">
          <TrophyIcon />
          Novo recorde neste nível!
        </p>
      )}
      {upNext && (
        <p className="mt-5">
          <Link href={`/quiz/${upNext}/`} className={buttonPrimary}>
            Jogar o nível {LEVEL_META[upNext].name}
          </Link>
        </p>
      )}
    </section>
  );
}
