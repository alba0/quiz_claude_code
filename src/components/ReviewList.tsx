"use client";

import { useEffect, useState } from "react";
import { answerLabel } from "@/lib/quiz";
import type { Question } from "@/lib/schema";
import { DocLink } from "./DocLink";
import { reviewItemId } from "./ScoreSummary";
import { card, cardShell, feedbackFor } from "./ui";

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

  // Uma marca do resumo pode apontar para um acerto escondido pelo filtro "Só erros".
  useEffect(() => {
    const onHash = () => {
      if (location.hash.startsWith("#pergunta-") && !document.querySelector(location.hash)) {
        setFilter("all");
        requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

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
        <h2 id="review-heading" className="text-xl font-bold">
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
        <p className={`${card} text-muted`}>Nenhum erro nesta partida. Parabéns!</p>
      ) : (
        <ol className={`${cardShell} divide-y divide-black/5`}>
          {items.map(({ q, i, userAnswer, correct }) => {
            const { Icon, reviewLabel, text, badge } = feedbackFor(correct);
            return (
              <li key={q.id} id={reviewItemId(i)} className="scroll-mt-4 px-5 py-5 sm:px-6">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-white ${badge}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted">
                      Pergunta {i + 1},{" "}
                      <span className={`font-semibold ${text}`}>{reviewLabel}</span>
                    </p>
                    <h3 className="mt-1 text-lg leading-snug font-bold">{q.statement}</h3>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                      <dt className="text-muted">Sua resposta:</dt>
                      <dd className="font-semibold">
                        {userAnswer === null ? "—" : answerLabel(userAnswer)}
                      </dd>
                      <dt className="text-muted">Resposta correta:</dt>
                      <dd className="font-semibold">{answerLabel(q.answer)}</dd>
                    </dl>
                    <p className="mt-3 leading-relaxed">{q.explanation}</p>
                    <p className="mt-2">
                      <DocLink href={q.sourceUrl} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
