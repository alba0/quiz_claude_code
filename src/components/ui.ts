/** Classes compartilhadas de botões e cards. */
export const card = "rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-6";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const buttonPrimary = `${buttonBase} bg-accent-600 text-white hover:bg-accent-700 disabled:hover:bg-accent-600`;

export const buttonSecondary = `${buttonBase} border border-black/15 bg-white text-ink hover:bg-black/5`;

export const buttonGhost = `${buttonBase} text-muted hover:bg-black/5 hover:text-ink`;

export const textLink =
  "font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800";
