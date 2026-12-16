export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];

export const ID_PREFIX: Record<Level, string> = {
  beginner: "beg",
  intermediate: "int",
  advanced: "adv",
};

export interface Topic {
  slug: string;
  label: string;
}

export interface LevelMeta {
  id: Level;
  name: string;
  tagline: string;
  description: string;
  topics: readonly Topic[];
}

export const LEVEL_META: Record<Level, LevelMeta> = {
  beginner: {
    id: "beginner",
    name: "Iniciante",
    tagline: "Negócio e conceitos",
    description: "O que é o Claude Code, onde roda, para quem serve, planos, segurança e controle.",
    topics: [
      { slug: "o-que-e", label: "O que é o Claude Code" },
      { slug: "onde-roda", label: "Onde roda" },
      { slug: "casos-de-uso", label: "Para quem é e casos de uso" },
      { slug: "planos-acesso", label: "Planos e acesso" },
      { slug: "seguranca", label: "Segurança e controle" },
      { slug: "chat-vs-code", label: "Claude (chat) vs. Claude Code" },
    ],
  },
  intermediate: {
    id: "intermediate",
    name: "Intermediário",
    tagline: "Uso do dia a dia",
    description: "CLAUDE.md, comandos slash, permissões e plan mode, contexto, git e atalhos.",
    topics: [
      { slug: "claude-md", label: "CLAUDE.md" },
      { slug: "comandos-slash", label: "Comandos slash" },
      { slug: "permissoes-plan-mode", label: "Modos de permissão e plan mode" },
      { slug: "contexto", label: "Gestão de contexto" },
      { slug: "git", label: "Integração com git" },
      { slug: "atalhos", label: "Atalhos e entrada de dados" },
    ],
  },
  advanced: {
    id: "advanced",
    name: "Avançado",
    tagline: "Extensão e automação",
    description:
      "Hooks, MCP, subagents, skills e plugins, settings, modo headless, SDK, CI e worktrees.",
    topics: [
      { slug: "hooks", label: "Hooks" },
      { slug: "mcp", label: "MCP" },
      { slug: "subagents", label: "Subagents" },
      { slug: "skills-plugins", label: "Skills e plugins" },
      { slug: "configuracao", label: "Arquivos de configuração" },
      { slug: "headless-sdk-ci", label: "Headless, Agent SDK e CI/CD" },
      { slug: "worktrees", label: "Git worktrees" },
    ],
  },
};

export function isLevel(value: unknown): value is Level {
  return typeof value === "string" && (LEVELS as readonly string[]).includes(value);
}

export function nextLevel(level: Level): Level | null {
  const i = LEVELS.indexOf(level);
  return LEVELS[i + 1] ?? null;
}

/** Posição do nível na trilha, começando em 1. */
export function levelNumber(level: Level): number {
  return LEVELS.indexOf(level) + 1;
}

/** Params das rotas `/quiz/[level]/…` (export estático). */
export function levelStaticParams(): { level: Level }[] {
  return LEVELS.map((level) => ({ level }));
}
