import Link from "next/link";
import { LEVEL_META, nextLevel } from "@/lib/levels";
import { formatScore, getScoreMessage, type GameOutcome } from "@/lib/quiz";
import { TrophyIcon } from "./icons";
import { buttonPrimary, card, feedbackFor } from "./ui";

interface ScoreSummaryProps {
  outcome: GameOutcome;
  /** Acerto (true) ou erro (false) de cada pergunta, na ordem da partida. */
  marks: readonly boolean[];
  isNewRecord: boolean;
}

export function reviewItemId(index: number): string {
  return `pergunta-${index + 1}`;
}

export function ScoreSummary({ outcome, marks, isNewRecord }: ScoreSummaryProps) {
  const { level, score, total } = outcome;
  const upNext = score === total ? nextLevel(level) : null;
  return (
    <section className={card} aria-labelledby="score-heading">
      {/* A nota é o título; o nível vem logo depois, como complemento da frase. */}
      <h1 id="score-heading">
        <span className="sr-only">Sua nota: </span>
        <span className="block text-5xl font-extrabold tracking-tight tabular-nums">
          {formatScore(score, total)}
        </span>
        <span className="mt-1 block text-lg font-semibold text-muted">
          no nível {LEVEL_META[level].name}
        </span>
      </h1>

      {/* A nota em sequência: cada marca leva à pergunta correspondente na revisão. */}
      <ol
        aria-label="Resposta de cada pergunta"
        className="mt-4 grid max-w-[24rem] grid-cols-10 gap-1 sm:gap-1.5"
      >
        {marks.map((correct, i) => {
          const { Icon, reviewLabel, badge } = feedbackFor(correct);
          return (
            <li key={i}>
              <a
                href={`#${reviewItemId(i)}`}
                className={`flex aspect-square items-center justify-center rounded-md text-white ${badge}`}
              >
                <Icon className="size-4" />
                <span className="sr-only">
                  Pergunta {i + 1}: {reviewLabel.toLowerCase()}
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-lg text-ink">{getScoreMessage(score, total)}</p>
      {isNewRecord && (
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent-100 px-4 py-1.5 font-semibold text-accent-800">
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
