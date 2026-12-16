import type { Metadata } from "next";
import Link from "next/link";
import { RankingClient } from "@/components/RankingClient";
import { textLink } from "@/components/ui";
import { RANKING_LIMIT } from "@/lib/ranking";

export const metadata: Metadata = {
  title: "Ranking global",
  description: `As ${RANKING_LIMIT} melhores notas de cada nível do Quiz Claude Code.`,
};

export default function RankingPage() {
  return (
    <main>
      <p className="mb-6">
        <Link href="/" className={textLink}>
          Voltar para o início
        </Link>
      </p>
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Ranking global</h1>
        <p className="mt-2 text-muted">
          As {RANKING_LIMIT} melhores notas de cada nível, uma por nickname. No empate, fica na
          frente quem chegou primeiro.
        </p>
      </header>
      <RankingClient />
    </main>
  );
}
