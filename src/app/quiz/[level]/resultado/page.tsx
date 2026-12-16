import type { Metadata } from "next";
import { ResultScreen } from "@/components/ResultScreen";
import { levelStaticParams } from "@/lib/levels";

export const dynamicParams = false;

export const generateStaticParams = levelStaticParams;

export const metadata: Metadata = {
  title: "Resultado",
  robots: { index: false },
};

export default function ResultPage() {
  return <ResultScreen />;
}
