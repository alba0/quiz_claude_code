import type { Question } from "@/lib/schema";
import { answerLabel } from "@/lib/quiz";
import { DocLink } from "./DocLink";
import { CheckIcon, XIcon } from "./icons";

export function FeedbackPanel({
  question,
  userAnswer,
}: {
  question: Question;
  userAnswer: boolean;
}) {
  const correct = userAnswer === question.answer;

  if (correct) {
    return (
      <div className="rounded-2xl border border-green-700/25 bg-green-50 p-5 motion-safe:animate-enter">
        <p className="flex items-center gap-2 text-lg font-semibold text-green-800">
          <CheckIcon className="size-6" />
          Correto!
        </p>
        <details className="mt-3 group">
          <summary className="cursor-pointer font-medium text-green-900 underline underline-offset-2">
            Ver explicação
          </summary>
          <p className="mt-2 text-ink">{question.explanation}</p>
          <p className="mt-2">
            <DocLink href={question.sourceUrl} />
          </p>
        </details>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-red-700/25 bg-red-50 p-5 motion-safe:animate-enter">
      <p className="flex items-center gap-2 text-lg font-semibold text-red-800">
        <XIcon className="size-6" />
        Incorreto
      </p>
      <p className="mt-2 font-semibold text-ink">
        Resposta correta: <strong className="text-red-900">{answerLabel(question.answer)}</strong>
      </p>
      <p className="mt-2 text-ink">{question.explanation}</p>
      <p className="mt-3">
        <DocLink href={question.sourceUrl} />
      </p>
    </div>
  );
}
