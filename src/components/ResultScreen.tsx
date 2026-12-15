"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuiz } from "@/context/QuizProvider";
import { ReviewList } from "./ReviewList";
import { SaveResultForm } from "./SaveResultForm";
import { ScoreSummary } from "./ScoreSummary";
import { buttonPrimary, buttonSecondary, card } from "./ui";

export function ResultScreen() {
  const router = useRouter();
  const { state, score, startNewGame, markSaved } = useQuiz();

  // Sem partida finalizada em memória (acesso direto ou recarregamento): volta para a Home.
  // Só `idle` redireciona: "Jogar novamente" muda o status para `in_progress` antes de navegar.
  useEffect(() => {
    if (state.status === "idle") router.replace("/");
  }, [state.status, router]);

  if (state.status !== "finished") return null;

  const playAgain = () => {
    startNewGame();
    router.push(`/quiz/${state.level}/`);
  };

  return (
    <main className="flex flex-col gap-6">
      <ScoreSummary
        level={state.level}
        score={score}
        total={state.questions.length}
        isNewRecord={state.isNewRecord}
      />

      <section className={card} aria-label="Salvar resultado">
        <SaveResultForm
          level={state.level}
          score={score}
          savedResultId={state.savedResultId}
          onSaved={markSaved}
        />
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" className={buttonPrimary} onClick={playAgain}>
          Jogar novamente (mesmo nível)
        </button>
        <Link href="/" className={buttonSecondary}>
          Escolher outro nível
        </Link>
      </div>

      <ReviewList questions={state.questions} answers={state.answers} />
    </main>
  );
}
