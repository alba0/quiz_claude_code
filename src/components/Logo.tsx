interface LogoMarkProps {
  className?: string;
}

/**
 * Marca do quiz: as teclas V e F sobrepostas, o mesmo elemento tipográfico dos
 * botões de resposta. Decorativa (`aria-hidden`): o nome vem sempre em texto ao lado.
 * Manter em sincronia com `src/app/icon.svg`.
 */
export function LogoMark({ className = "size-12" }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {/* Tecla F, atrás: contornada, como a `.glyph-key`. */}
      <rect x="26" y="8" width="34" height="34" rx="8" fill="#b4532f" />
      <rect
        x="26"
        y="4"
        width="34"
        height="34"
        rx="8"
        fill="#fff"
        stroke="#b4532f"
        strokeWidth="3"
      />
      <path
        d="M40 29V13h10M40 21h7"
        fill="none"
        stroke="#9e4527"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tecla V, na frente: preenchida, com a borda de baixo mais escura. */}
      <g stroke="#faf9f7" strokeWidth="3" paintOrder="stroke">
        <rect x="4" y="27" width="34" height="34" rx="8" fill="#8f3e22" />
        <rect x="4" y="23" width="34" height="34" rx="8" fill="#b4532f" />
      </g>
      <path
        d="M14 32l7 16 7-16"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Marca + nome do quiz, usada no topo da Home. */
export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <LogoMark className="size-12 shrink-0" />
      <p className="leading-tight">
        <span className="block text-lg font-extrabold tracking-tight">Quiz Claude Code</span>
        <span className="block text-sm text-muted">Verdadeiro ou Falso</span>
      </p>
    </div>
  );
}
