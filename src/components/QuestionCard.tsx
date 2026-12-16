export function QuestionCard({ statement }: { statement: string }) {
  return (
    <div className="motion-safe:animate-enter">
      <h2 className="text-2xl leading-snug font-bold text-pretty sm:text-[1.75rem]">{statement}</h2>
    </div>
  );
}
