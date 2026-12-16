import { HomeClient } from "@/components/HomeClient";
import { QUESTIONS_PER_GAME } from "@/lib/quiz";

export default function HomePage() {
  return (
    <main>
      <header className="mb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent-700">
          Quiz · Verdadeiro ou Falso
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Quanto você sabe de Claude Code?
        </h1>
        <p className="mt-3 text-lg text-muted text-balance">
          {QUESTIONS_PER_GAME} perguntas de Verdadeiro ou Falso. Aprenda com as explicações no
          final.
        </p>
      </header>
      <HomeClient />
    </main>
  );
}
