import { notFound } from "next/navigation";
import { QuizProvider } from "@/context/QuizProvider";
import { isLevel, levelStaticParams } from "@/lib/levels";

export const dynamicParams = false;

export const generateStaticParams = levelStaticParams;

/**
 * O provider fica no layout para que a partida continue em memória ao navegar
 * de /quiz/[level] para /quiz/[level]/resultado.
 */
export default async function QuizLayout({ children, params }: LayoutProps<"/quiz/[level]">) {
  const { level } = await params;
  if (!isLevel(level)) notFound();
  return <QuizProvider level={level}>{children}</QuizProvider>;
}
