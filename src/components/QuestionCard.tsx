import { card } from "./ui";

export function QuestionCard({ statement }: { statement: string }) {
  return (
    <div className={`${card} motion-safe:animate-enter`}>
      <p className="text-sm font-semibold uppercase tracking-wide text-accent-700">
        Verdadeiro ou falso?
      </p>
      <h2 className="mt-3 text-xl leading-snug font-semibold text-balance sm:text-2xl">
        {statement}
      </h2>
    </div>
  );
}
