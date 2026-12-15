import data from "@/data/questions.json";
import type { Question } from "./schema";

/** Banco de perguntas. A validação com Zod roda nos testes (`npm run validate:questions`). */
export const QUESTION_BANK = data as Question[];
