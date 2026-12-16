import { ExternalIcon } from "./icons";
import { textLink } from "./ui";

import type { ReactNode } from "react";

/** Link externo para a documentação; abre em nova aba para não interromper a partida. */
export function DocLink({
  href,
  children = "Saiba mais na documentação",
}: {
  href: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${textLink} inline-flex items-center gap-1`}
    >
      {children}
      <ExternalIcon />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}
