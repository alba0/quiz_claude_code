import { ExternalIcon } from "./icons";
import { textLink } from "./ui";

export function DocLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${textLink} inline-flex items-center gap-1`}
    >
      Saiba mais na documentação
      <ExternalIcon />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}
