import type { Metadata } from "next";
import { ResultScreen } from "@/components/ResultScreen";
import { LEVELS } from "@/lib/levels";

export const dynamicParams = false;

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }));
}

export const metadata: Metadata = {
  title: "Resultado",
  robots: { index: false },
};

export default function ResultPage() {
  return <ResultScreen />;
}
