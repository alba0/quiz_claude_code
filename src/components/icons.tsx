import type { ReactNode } from "react";

interface IconProps {
  className?: string;
}

/** Moldura comum dos ícones de traço (decorativos: `aria-hidden`). */
function StrokeIcon({
  className,
  strokeWidth = 2,
  children,
}: {
  className: string;
  strokeWidth?: number;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function CheckIcon({ className = "size-5" }: IconProps) {
  return (
    <StrokeIcon className={className} strokeWidth={2.5}>
      <path d="M5 12.5 10 17.5 19 7" />
    </StrokeIcon>
  );
}

export function XIcon({ className = "size-5" }: IconProps) {
  return (
    <StrokeIcon className={className} strokeWidth={2.5}>
      <path d="M6 6l12 12M18 6 6 18" />
    </StrokeIcon>
  );
}

export function AlertIcon({ className = "size-5" }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </StrokeIcon>
  );
}

export function TrophyIcon({ className = "size-5" }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </StrokeIcon>
  );
}

export function ExternalIcon({ className = "size-4" }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </StrokeIcon>
  );
}
