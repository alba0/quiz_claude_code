import type { Ref } from "react";

interface AnswerButtonsProps {
  onAnswer: (value: boolean) => void;
  /** Resposta dada (null = ainda não respondeu). */
  selected: boolean | null;
  trueButtonRef?: Ref<HTMLButtonElement>;
}

const base =
  "flex min-h-16 flex-1 flex-col items-center justify-center rounded-2xl border-2 px-4 py-3 text-lg font-semibold transition-colors disabled:cursor-not-allowed";

export function AnswerButtons({ onAnswer, selected, trueButtonRef }: AnswerButtonsProps) {
  const answered = selected !== null;

  const cls = (value: boolean) => {
    if (!answered) return `${base} border-accent-600 bg-white text-accent-700 hover:bg-accent-50`;
    return selected === value
      ? `${base} border-ink bg-ink text-white`
      : `${base} border-black/10 bg-white text-muted opacity-70`;
  };

  const button = (value: boolean, label: string, key: string) => (
    <button
      type="button"
      ref={value ? trueButtonRef : undefined}
      className={cls(value)}
      disabled={answered}
      aria-pressed={selected === value}
      aria-keyshortcuts={key}
      onClick={() => onAnswer(value)}
    >
      {label}
      {answered && selected === value && <span className="text-xs font-normal">sua resposta</span>}
    </button>
  );

  return (
    <div className="flex gap-3" role="group" aria-label="Sua resposta">
      {button(true, "Verdadeiro", "V ArrowLeft")}
      {button(false, "Falso", "F ArrowRight")}
    </div>
  );
}
