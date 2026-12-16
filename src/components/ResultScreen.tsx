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
  const { state, outcome, markSaved } = useQuiz();

  // Sem partida finalizada em memória (acesso direto, recarregamento ou voltar no
  // navegador para uma partida em andamento): volta para a Home (PRD §11.3).
  useEffect(() => {
    if (state.status !== "finished") router.replace("/");
  }, [state.status, router]);

  if (state.status !== "finished") return null;

  return (
    <main className="flex flex-col gap-6">
      <ScoreSummary
        outcome={outcome}
        marks={state.questions.map((q, i) => state.answers[i] === q.answer)}
        isNewRecord={state.isNewRecord}
      />

      <section className={card} aria-label="Salvar resultado">
        <SaveResultForm outcome={outcome} savedResultId={state.savedResultId} onSaved={markSaved} />
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        {/* A tela de partida sorteia uma nova ao montar, já que esta está finalizada. */}
        <Link href={`/quiz/${state.level}/`} className={buttonPrimary}>
          Jogar novamente (mesmo nível)
        </Link>
        <Link href="/" className={buttonSecondary}>
          Escolher outro nível
        </Link>
      </div>

      <ReviewList questions={state.questions} answers={state.answers} />
    </main>
  );
}
