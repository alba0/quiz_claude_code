import Link from "next/link";
import { buttonPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
      <p className="text-6xl font-bold text-accent-600">404</p>
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-muted">
        Essa afirmação é verdadeira: a página que você procura não existe.
      </p>
      <Link href="/" className={buttonPrimary}>
        Voltar para o início
      </Link>
    </main>
  );
}
