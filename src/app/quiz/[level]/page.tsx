import type { Metadata } from "next";
import { QuizScreen } from "@/components/QuizScreen";
import { isLevel, LEVEL_META, levelStaticParams } from "@/lib/levels";

export const dynamicParams = false;

export const generateStaticParams = levelStaticParams;

export async function generateMetadata({ params }: PageProps<"/quiz/[level]">): Promise<Metadata> {
  const { level } = await params;
  return { title: isLevel(level) ? `Nível ${LEVEL_META[level].name}` : "Quiz" };
}

export default function QuizPage() {
  return <QuizScreen />;
}
