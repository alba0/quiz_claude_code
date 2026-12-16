import type { Question } from "@/lib/schema";
import { answerLabel } from "@/lib/quiz";
import { DocLink } from "./DocLink";
import { feedbackFor } from "./ui";

export function FeedbackPanel({
  question,
  userAnswer,
}: {
  question: Question;
  userAnswer: boolean;
}) {
  const correct = userAnswer === question.answer;
  const { Icon, title, panel, text } = feedbackFor(correct);

  const explanation = (
    <>
      <p className="mt-2 text-ink">{question.explanation}</p>
      <p className="mt-2">
        <DocLink href={question.sourceUrl} />
      </p>
    </>
  );

  return (
    <div className={`rounded-2xl border p-5 motion-safe:animate-enter ${panel}`}>
      <p className={`flex items-center gap-2 text-lg font-semibold ${text}`}>
        <Icon className="size-6" />
        {title}
      </p>
      {correct ? (
        <details className="mt-3 group">
          <summary className="cursor-pointer font-medium text-green-900 underline underline-offset-2">
            Ver explicação
          </summary>
          {explanation}
        </details>
      ) : (
        <>
          <p className="mt-2 font-semibold text-ink">
            Resposta correta:{" "}
            <strong className="text-red-900">{answerLabel(question.answer)}</strong>
          </p>
          {explanation}
        </>
      )}
    </div>
  );
}
