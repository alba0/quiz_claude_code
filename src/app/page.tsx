import { HomeClient } from "@/components/HomeClient";
import { Logo } from "@/components/Logo";
import { QUESTIONS_PER_GAME } from "@/lib/quiz";

export default function HomePage() {
  return (
    <main>
      <header className="mb-10 max-w-[34rem]">
        <Logo />
        <h1 className="mt-8 text-[2rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-[2.75rem]">
          Quanto você sabe de Claude Code?
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          {QUESTIONS_PER_GAME} afirmações por partida. Para cada uma, você responde{" "}
          <kbd className="glyph-key">V</kbd> ou <kbd className="glyph-key">F</kbd> e, logo em
          seguida, vê o porquê, com o link da documentação oficial.
        </p>
      </header>
      <HomeClient />
    </main>
  );
}
