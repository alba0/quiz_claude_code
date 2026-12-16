import { z } from "zod";
import { ID_PREFIX, LEVEL_META, LEVELS } from "./levels";

export const LevelSchema = z.enum(LEVELS);

/** Hosts da documentação oficial aceitos em `sourceUrl` (PRD §9.2). */
const ALLOWED_DOC_HOSTS = ["docs.anthropic.com", "code.claude.com"];

/** O prefixo é conferido por nível no `superRefine`; aqui só o formato. */
const ID_PATTERN = new RegExp(`^(${Object.values(ID_PREFIX).join("|")})-\\d{3}$`);

export const QuestionSchema = z
  .object({
    id: z.string().regex(ID_PATTERN, "id deve ser beg-/int-/adv- + 3 dígitos"),
    level: LevelSchema,
    topic: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "topic deve ser um slug"),
    statement: z.string().min(20).max(200),
    answer: z.boolean(),
    explanation: z.string().min(60).max(500),
    sourceUrl: z
      .url({ protocol: /^https$/ })
      .refine((u) => ALLOWED_DOC_HOSTS.includes(new URL(u).hostname), {
        message: "sourceUrl deve apontar para a documentação oficial",
      }),
    lastVerified: z.iso.date(),
  })
  .strict()
  .superRefine((q, ctx) => {
    if (!q.id.startsWith(`${ID_PREFIX[q.level]}-`)) {
      ctx.addIssue({
        code: "custom",
        path: ["id"],
        message: `id de nível ${q.level} deve começar com ${ID_PREFIX[q.level]}-`,
      });
    }
    if (!LEVEL_META[q.level].topics.some((t) => t.slug === q.topic)) {
      ctx.addIssue({
        code: "custom",
        path: ["topic"],
        message: `topic "${q.topic}" não pertence ao nível ${q.level}`,
      });
    }
  });

export type Question = z.infer<typeof QuestionSchema>;

export const QuestionBankSchema = z.array(QuestionSchema);

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;

export const NicknameSchema = z
  .string()
  .trim()
  .min(NICKNAME_MIN, `O nickname deve ter entre ${NICKNAME_MIN} e ${NICKNAME_MAX} caracteres`)
  .max(NICKNAME_MAX, `O nickname deve ter entre ${NICKNAME_MIN} e ${NICKNAME_MAX} caracteres`)
  .regex(/^[\p{L}\p{M}\p{N} _-]+$/u, "Use apenas letras, números, espaço, _ e -");

export const SavedResultSchema = z.object({
  id: z.string().min(1),
  nickname: z.string(),
  level: LevelSchema,
  score: z.number().int().min(0),
  total: z.number().int().positive(),
  date: z.string(),
});

export type SavedResult = z.infer<typeof SavedResultSchema>;

export const LevelStatsSchema = z.object({
  bestScore: z.number().int().min(0),
  bestScoreDate: z.string(),
  plays: z.number().int().min(0),
});

export type LevelStats = z.infer<typeof LevelStatsSchema>;

export const StoredDataSchema = z.object({
  levels: z.partialRecord(LevelSchema, LevelStatsSchema),
  lastQuestionIds: z.partialRecord(LevelSchema, z.array(z.string())),
  lastNickname: z.string().nullable(),
  results: z.array(SavedResultSchema),
});

export type StoredData = z.infer<typeof StoredDataSchema>;
