import type { Metadata } from "next";
import { QuizScreen } from "@/components/QuizScreen";
import { isLevel, LEVEL_META, LEVELS } from "@/lib/levels";

export const dynamicParams = false;

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: PageProps<"/quiz/[level]">): Promise<Metadata> {
  const { level } = await params;
  return { title: isLevel(level) ? `Nível ${LEVEL_META[level].name}` : "Quiz" };
}

export default function QuizPage() {
  return <QuizScreen />;
}
