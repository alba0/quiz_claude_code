"use client";

import { useState } from "react";
import { answerLabel } from "@/lib/quiz";
import type { Question } from "@/lib/schema";
import { DocLink } from "./DocLink";
import { CheckIcon, XIcon } from "./icons";
import { card } from "./ui";

interface ReviewListProps {
  questions: readonly Question[];
  answers: readonly (boolean | null)[];
}

type Filter = "all" | "wrong";

export function ReviewList({ questions, answers }: ReviewListProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const items = questions
    .map((q, i) => ({ q, i, userAnswer: answers[i] ?? null, correct: answers[i] === q.answer }))
    .filter((x) => filter === "all" || !x.correct);

  const filterButton = (value: Filter, label: string) => (
    <button
      type="button"
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
      className="min-h-10 rounded-lg px-4 text-sm font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
    >
      {label}
    </button>
  );

  return (
    <section aria-labelledby="review-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="review-heading" className="text-xl font-semibold">
          Revisão
        </h2>
        <div
          role="group"
          aria-label="Filtrar revisão"
          className="flex gap-1 rounded-xl bg-black/5 p-1"
        >
          {filterButton("all", "Todas")}
          {filterButton("wrong", "Só erros")}
        </div>
      </div>

      {items.length === 0 ? (
        <p className={`${card} text-center text-muted`}>Nenhum erro nesta partida. Parabéns!</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map(({ q, i, userAnswer, correct }) => (
            <li key={q.id} className={card}>
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-white ${correct ? "bg-green-700" : "bg-red-700"}`}
                >
                  {correct ? <CheckIcon className="size-4" /> : <XIcon className="size-4" />}
                </span>
                <div className="flex-1">
                  <p className="text-sm text-muted">
                    Pergunta {i + 1} ·{" "}
                    <span
                      className={
                        correct ? "font-semibold text-green-800" : "font-semibold text-red-800"
                      }
                    >
                      {correct ? "Acertou" : "Errou"}
                    </span>
                  </p>
                  <h3 className="mt-1 font-semibold">{q.statement}</h3>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-muted">Sua resposta:</dt>
                    <dd className="font-medium">
                      {userAnswer === null ? "—" : answerLabel(userAnswer)}
                    </dd>
                    <dt className="text-muted">Resposta correta:</dt>
                    <dd className="font-medium">{answerLabel(q.answer)}</dd>
                  </dl>
                  <p className="mt-3">{q.explanation}</p>
                  <p className="mt-2">
                    <DocLink href={q.sourceUrl} />
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
