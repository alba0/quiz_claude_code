"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from "react";
import { QUESTION_BANK } from "@/lib/bank";
import type { Level } from "@/lib/levels";
import { computeScore, drawQuestions, type GameOutcome } from "@/lib/quiz";
import type { Question } from "@/lib/schema";
import { loadData, recordFinishedGame } from "@/lib/storage";

export interface QuizState {
  level: Level;
  questions: Question[];
  /** Resposta do usuário por índice (definitiva após o clique). */
  answers: (boolean | null)[];
  currentIndex: number;
  phase: "answering" | "feedback";
  /** `idle` = nenhuma partida em memória (ex.: página recarregada). */
  status: "idle" | "in_progress" | "finished";
  isNewRecord: boolean;
  savedResultId: string | null;
}

export type QuizAction =
  | { type: "START"; questions: Question[] }
  | { type: "ANSWER"; value: boolean }
  | { type: "NEXT" }
  | { type: "FINISH"; isNewRecord: boolean }
  | { type: "MARK_SAVED"; id: string }
  | { type: "RESET" };

export function initialQuizState(level: Level): QuizState {
  return {
    level,
    questions: [],
    answers: [],
    currentIndex: 0,
    phase: "answering",
    status: "idle",
    isNewRecord: false,
    savedResultId: null,
  };
}

/** A partida está em andamento e todas as perguntas foram respondidas. */
export function canFinish(state: QuizState): boolean {
  return state.status === "in_progress" && state.answers.every((a) => a !== null);
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "START":
      return {
        ...initialQuizState(state.level),
        questions: action.questions,
        answers: action.questions.map(() => null),
        status: "in_progress",
      };
    case "ANSWER": {
      // A resposta é definitiva: ignora cliques fora da fase de resposta (RF-07).
      if (state.status !== "in_progress" || state.phase !== "answering") return state;
      const answers = [...state.answers];
      answers[state.currentIndex] = action.value;
      return { ...state, answers, phase: "feedback" };
    }
    case "NEXT":
      if (state.status !== "in_progress" || state.phase !== "feedback") return state;
      if (state.currentIndex >= state.questions.length - 1) return state;
      return { ...state, currentIndex: state.currentIndex + 1, phase: "answering" };
    case "FINISH": {
      if (!canFinish(state)) return state;
      return { ...state, status: "finished", isNewRecord: action.isNewRecord };
    }
    case "MARK_SAVED":
      if (state.status !== "finished" || state.savedResultId) return state;
      return { ...state, savedResultId: action.id };
    case "RESET":
      return initialQuizState(state.level);
  }
}

interface QuizContextValue {
  state: QuizState;
  score: number;
  /** Nível, nota e total da partida atual. */
  outcome: GameOutcome;
  answer: (value: boolean) => void;
  next: () => void;
  /** Sorteia e inicia uma nova partida do nível. */
  startNewGame: () => void;
  /** Registra a partida no histórico e marca como finalizada. */
  finish: () => void;
  markSaved: (id: string) => void;
  reset: () => void;
}

const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ level, children }: { level: Level; children: ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, level, initialQuizState);
  const score = computeScore(state.questions, state.answers);
  const outcome = useMemo<GameOutcome>(
    () => ({ level, score, total: state.questions.length }),
    [level, score, state.questions.length],
  );

  const startNewGame = useCallback(() => {
    const lastIds = loadData().lastQuestionIds[level] ?? [];
    dispatch({ type: "START", questions: drawQuestions(QUESTION_BANK, level, lastIds) });
  }, [level]);

  const finish = useCallback(() => {
    if (!canFinish(state)) return;
    const { isNewRecord } = recordFinishedGame(
      level,
      score,
      state.questions.map((q) => q.id),
    );
    dispatch({ type: "FINISH", isNewRecord });
  }, [level, score, state]);

  const value = useMemo<QuizContextValue>(
    () => ({
      state,
      score,
      outcome,
      answer: (value) => dispatch({ type: "ANSWER", value }),
      next: () => dispatch({ type: "NEXT" }),
      startNewGame,
      finish,
      markSaved: (id) => dispatch({ type: "MARK_SAVED", id }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [state, score, outcome, startNewGame, finish],
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuiz(): QuizContextValue {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuiz deve ser usado dentro de <QuizProvider>");
  return ctx;
}
