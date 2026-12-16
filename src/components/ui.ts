import { CheckIcon, XIcon } from "./icons";

/** Classes compartilhadas de botões e cards. */
/** Superfície sem padding, para listas com divisórias (cada item define o seu). */
export const cardShell = "rounded-2xl border border-black/5 bg-white shadow-sm";

export const card = `${cardShell} p-5 sm:p-6`;

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-base font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const buttonPrimary = `${buttonBase} bg-accent-600 text-white hover:bg-accent-700 disabled:hover:bg-accent-600`;

export const buttonSecondary = `${buttonBase} border border-black/15 bg-white text-ink hover:bg-black/5`;

export const buttonGhost = `${buttonBase} text-muted hover:bg-black/5 hover:text-ink`;

export const textLink =
  "font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800";

/**
 * Estilos de acerto/erro compartilhados pelo feedback e pela revisão.
 * Verde e vermelho sempre vêm com ícone e texto.
 */
export const answerFeedback = {
  correct: {
    Icon: CheckIcon,
    title: "Correto!",
    reviewLabel: "Acertou",
    panel: "border-green-700/25 bg-green-50",
    text: "text-green-800",
    badge: "bg-green-700",
  },
  wrong: {
    Icon: XIcon,
    title: "Incorreto",
    reviewLabel: "Errou",
    panel: "border-red-700/25 bg-red-50",
    text: "text-red-800",
    badge: "bg-red-700",
  },
} as const;

export function feedbackFor(correct: boolean) {
  return correct ? answerFeedback.correct : answerFeedback.wrong;
}
