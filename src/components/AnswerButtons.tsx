import type { Ref } from "react";
import { answerLabel } from "@/lib/quiz";

interface AnswerButtonsProps {
  onAnswer: (value: boolean) => void;
  /** Resposta dada (null = ainda não respondeu). */
  selected: boolean | null;
  trueButtonRef?: Ref<HTMLButtonElement>;
}

const answerButtonBase =
  "flex min-h-28 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-4 py-4 disabled:cursor-not-allowed";

/**
 * Os botões mostram a letra do atalho (V / F) em tamanho grande, com o nome da
 * resposta embaixo. A letra é decorativa: o nome acessível é "Verdadeiro"/"Falso".
 */
export function AnswerButtons({ onAnswer, selected, trueButtonRef }: AnswerButtonsProps) {
  const answered = selected !== null;

  const answerButtonClass = (value: boolean) => {
    if (!answered) {
      return `${answerButtonBase} border-accent-600 bg-white text-accent-700 shadow-[0_3px_0_var(--color-accent-600)] hover:bg-accent-50 active:translate-y-[3px] active:shadow-none`;
    }
    return selected === value
      ? `${answerButtonBase} border-ink bg-ink text-white`
      : `${answerButtonBase} border-black/10 bg-white text-muted opacity-60`;
  };

  const button = (value: boolean) => {
    const label = answerLabel(value);
    return (
      <button
        type="button"
        ref={value ? trueButtonRef : undefined}
        className={answerButtonClass(value)}
        disabled={answered}
        aria-pressed={selected === value}
        aria-keyshortcuts={value ? "V ArrowLeft" : "F ArrowRight"}
        onClick={() => onAnswer(value)}
      >
        <span aria-hidden="true" className="text-5xl leading-none font-extrabold">
          {label[0]}
        </span>
        <span className="text-base font-semibold">{label}</span>
        {answered && selected === value && (
          <span className="text-xs font-normal">sua resposta</span>
        )}
      </button>
    );
  };

  return (
    <div className="flex gap-3" role="group" aria-label="Sua resposta">
      {button(true)}
      {button(false)}
    </div>
  );
}
