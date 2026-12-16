"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuiz } from "@/context/QuizProvider";
import { LEVEL_META } from "@/lib/levels";
import { AnswerButtons } from "./AnswerButtons";
import { ConfirmDialog } from "./ConfirmDialog";
import { FeedbackPanel } from "./FeedbackPanel";
import { ProgressBar } from "./ProgressBar";
import { QuestionCard } from "./QuestionCard";
import { buttonGhost, buttonPrimary } from "./ui";

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/** Elementos que já fazem algo com Enter. O `<summary>` não entra: Espaço o abre. */
function isActivatable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ["BUTTON", "A"].includes(target.tagName);
}

export function QuizScreen() {
  const router = useRouter();
  const { state, answer, next, finish, startNewGame, reset } = useQuiz();
  const [confirmExit, setConfirmExit] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const trueRef = useRef<HTMLButtonElement>(null);
  const meta = LEVEL_META[state.level];

  // Entrar na página inicia uma partida, a menos que já haja uma em andamento
  // (ex.: "Jogar novamente" já sorteou antes de navegar).
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (state.status !== "in_progress") startNewGame();
  }, [state.status, startNewGame]);

  const question = state.questions[state.currentIndex];
  const userAnswer = state.answers[state.currentIndex] ?? null;
  const total = state.questions.length;
  const isLast = state.currentIndex === total - 1;

  // Foco: botão "Próxima" após responder; botão "Verdadeiro" ao trocar de pergunta.
  const prevIndex = useRef(state.currentIndex);
  useEffect(() => {
    if (state.phase === "feedback") {
      nextRef.current?.focus();
    } else if (prevIndex.current !== state.currentIndex) {
      trueRef.current?.focus();
    }
    prevIndex.current = state.currentIndex;
  }, [state.phase, state.currentIndex]);

  const onNext = useCallback(() => {
    if (isLast) {
      finish();
      router.push(`/quiz/${state.level}/resultado/`);
    } else {
      next();
    }
  }, [isLast, finish, next, router, state.level]);

  // Atalhos (RF-14): V/← = Verdadeiro, F/→ = Falso; Enter avança depois de responder.
  useEffect(() => {
    if (state.status !== "in_progress" || confirmExit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target)) return;
      if (state.phase === "feedback") {
        // Botões e links tratam o próprio Enter (ex.: "Saiba mais na documentação").
        if (e.key === "Enter" && !isActivatable(e.target)) {
          e.preventDefault();
          onNext();
        }
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "v" || k === "arrowleft") {
        e.preventDefault();
        answer(true);
      } else if (k === "f" || k === "arrowright") {
        e.preventDefault();
        answer(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.status, state.phase, confirmExit, answer, onNext]);

  // Fechar ou recarregar a aba no meio da partida pede confirmação do navegador (RF-13).
  useEffect(() => {
    if (state.status !== "in_progress") return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [state.status]);

  const onExit = () => {
    setConfirmExit(false);
    reset();
    router.push("/");
  };

  if (state.status !== "in_progress" || !question) {
    return (
      <p className="py-16 text-center text-muted" role="status">
        Carregando perguntas…
      </p>
    );
  }

  return (
    <main className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">
          Nível {meta.name}
          <span className="sr-only">: Quiz Claude Code</span>
        </h1>
        <button type="button" className={buttonGhost} onClick={() => setConfirmExit(true)}>
          Sair
        </button>
      </div>

      <ProgressBar current={state.currentIndex + 1} total={total} />

      <div aria-live="polite" className="sr-only">
        {`Pergunta ${state.currentIndex + 1} de ${total}: ${question.statement}`}
      </div>

      <QuestionCard key={question.id} statement={question.statement} />

      <AnswerButtons onAnswer={answer} selected={userAnswer} trueButtonRef={trueRef} />

      {state.phase === "answering" && (
        <p className="hidden text-center text-sm text-muted sm:block">
          Atalhos: <kbd className="font-mono">V</kbd> ou <kbd className="font-mono">←</kbd> para
          Verdadeiro, <kbd className="font-mono">F</kbd> ou <kbd className="font-mono">→</kbd> para
          Falso.
        </p>
      )}

      <div aria-live="polite">
        {state.phase === "feedback" && userAnswer !== null && (
          <FeedbackPanel question={question} userAnswer={userAnswer} />
        )}
      </div>

      {state.phase === "feedback" && (
        <button
          ref={nextRef}
          type="button"
          className={`${buttonPrimary} w-full sm:self-end sm:w-auto`}
          onClick={onNext}
        >
          {isLast ? "Ver resultado" : "Próxima pergunta"}
        </button>
      )}

      <ConfirmDialog
        open={confirmExit}
        title="Sair da partida?"
        message="Seu progresso nesta partida será perdido."
        confirmLabel="Sair"
        cancelLabel="Continuar jogando"
        onConfirm={onExit}
        onCancel={() => setConfirmExit(false)}
      />
    </main>
  );
}
