import type { Ref } from "react";
import { answerLabel } from "@/lib/quiz";

interface AnswerButtonsProps {
  onAnswer: (value: boolean) => void;
  /** Resposta dada (null = ainda não respondeu). */
  selected: boolean | null;
  trueButtonRef?: Ref<HTMLButtonElement>;
}

const answerButtonBase =
  "flex min-h-16 flex-1 flex-col items-center justify-center rounded-2xl border-2 px-4 py-3 text-lg font-semibold motion-safe:transition-colors disabled:cursor-not-allowed";

export function AnswerButtons({ onAnswer, selected, trueButtonRef }: AnswerButtonsProps) {
  const answered = selected !== null;

  const answerButtonClass = (value: boolean) => {
    if (!answered) {
      return `${answerButtonBase} border-accent-600 bg-white text-accent-700 hover:bg-accent-50`;
    }
    return selected === value
      ? `${answerButtonBase} border-ink bg-ink text-white`
      : `${answerButtonBase} border-black/10 bg-white text-muted opacity-70`;
  };

  const button = (value: boolean) => (
    <button
      type="button"
      ref={value ? trueButtonRef : undefined}
      className={answerButtonClass(value)}
      disabled={answered}
      aria-pressed={selected === value}
      aria-keyshortcuts={value ? "V ArrowLeft" : "F ArrowRight"}
      onClick={() => onAnswer(value)}
    >
      {answerLabel(value)}
      {answered && selected === value && <span className="text-xs font-normal">sua resposta</span>}
    </button>
  );

  return (
    <div className="flex gap-3" role="group" aria-label="Sua resposta">
      {button(true)}
      {button(false)}
    </div>
  );
}
