# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Quiz de Verdadeiro ou Falso sobre o Claude Code, em pt-BR. A especificação completa está em `prd.md`; quando ele divergir deste arquivo, o PRD é a fonte de verdade sobre o produto.

**Next.js 16:** as APIs mudaram em relação às versões anteriores. Antes de usar uma API do Next, consulte `node_modules/next/dist/docs/` (veja `AGENTS.md`).

## Comandos

```bash
npm run dev                  # servidor de desenvolvimento
npm run build                # export estático em out/
npm start                    # serve o out/ (rode o build antes)
npm run lint                 # ESLint + prettier --check
npm run format               # prettier --write
npm run typecheck            # next typegen + tsc (gera os tipos PageProps/LayoutProps)
npm test                     # Vitest (unitários + componentes)
npx vitest run tests/unit/quiz.test.ts      # um arquivo
npx vitest run -t "nome do teste"           # um teste pelo nome
npm run validate:questions   # valida src/data/questions.json
npm run test:e2e             # Playwright sobre o out/ (exige build antes)
npm run lighthouse           # Lighthouse CI sobre o out/ (mobile, ≥ 90 nas 4 categorias)
npx playwright test tests/e2e/quiz.spec.ts --project=desktop
```

O CI (`.github/workflows/ci.yml`) roda lint → typecheck → test → build → test:e2e → lighthouse.

## Arquitetura

- **Export estático, sem backend** (`output: 'export'` em `next.config.ts`). `cacheComponents` e `partialPrefetching` ficam desligados porque não funcionam com export. Não use Route Handlers dinâmicos, Server Actions, cookies, redirects do config nem `dynamicParams: true`. As rotas dinâmicas usam `generateStaticParams` com `dynamicParams = false`.
- **`src/lib/`** concentra a lógica pura, e mudanças ali exigem testes:
  - `levels.ts`: os níveis e os slugs de subtemas de cada um. O `topic` de uma pergunta precisa ser um desses slugs.
  - `schema.ts`: os schemas Zod (pergunta, nickname, dados salvos). Os tipos vêm de `z.infer`.
  - `quiz.ts`: o sorteio com Fisher–Yates e RNG injetável (4 a 6 verdadeiras, evitando os IDs da partida anterior), a nota e as mensagens por faixa.
  - `storage.ts`: o único ponto de acesso ao `localStorage`, na chave `cc-quiz:v1`. Nunca lança erro: dados corrompidos ou ausentes viram o padrão. Também expõe `subscribe`/`getSnapshot` para o `useSyncExternalStore`.
- **Ranking global (Supabase):** `src/lib/supabase.ts` cria o cliente com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (em `.env.local`, veja `.env.example`) e devolve `null` sem elas; `src/lib/ranking.ts` (`fetchRanking`, `submitScore`, `isRankingEnabled`) nunca lança. Sem as variáveis (ex.: CI), o ranking some da UI. A publicação é opt-in no `SaveResultForm`, para os E2E locais não gravarem no banco real. O esquema, o RLS e a view `leaderboard` ficam em `supabase/migrations/`; mudanças no banco entram como uma nova migration. Use só a chave `anon`, nunca a `service_role` nem a senha do Postgres.
- **Leitura do localStorage na UI:** use `useStoredData()` (`src/lib/useStoredData.ts`). Ele devolve `null` no servidor e durante a hidratação, o que evita mismatch sem chamar `setState` em efeitos (a regra de lint do React proíbe isso).
- **Estado da partida:** `useReducer` em `src/context/QuizProvider.tsx`. O provider fica em `src/app/quiz/[level]/layout.tsx`, de propósito, para que a partida continue em memória ao navegar de `/quiz/[level]/` para `/quiz/[level]/resultado/`. Recarregar a página perde a partida (comportamento previsto no PRD). `ResultScreen` redireciona para `/` sempre que o status não é `finished` (inclusive ao voltar no navegador para uma partida já reiniciada).
- **Fim da partida:** `finish()` grava recorde e partidas jogadas no handler do clique em "Ver resultado", e não num `useEffect`, para não contar a partida duas vezes no StrictMode. O recorde só é atualizado se a nota for estritamente maior.
- `QuizScreen` inicia a partida uma única vez ao montar, a menos que já exista uma em andamento. "Jogar novamente" é só um link: como a partida anterior está `finished`, a tela de partida sorteia uma nova ao montar.
- Durante a partida, `QuizScreen` registra `beforeunload` (fechar ou recarregar a aba pede confirmação) e trata `Enter` globalmente na fase de feedback. Links externos abrem em nova aba (`DocLink`) para não descartar a partida.
- `trailingSlash: true`: links internos terminam com `/` (ex.: `/quiz/beginner/`).

## Convenções

- Todo texto de UI em pt-BR. Nomes de recursos ficam em inglês (hooks, subagents, plan mode…).
- Cores: `accent-600` (#B4532F) e mais escuras para texto e botões, que passam no contraste AA. `accent-500` (#D97757) só como detalhe decorativo. Verde e vermelho sempre acompanhados de ícone e texto. Nenhum logotipo ou marca da Anthropic.
- Animações só com `motion-safe:`. O nickname é sempre renderizado como texto.
- Visual: o elemento de destaque é a letra do atalho (V / F), nos botões de resposta e na classe `.glyph-key`. Fora dele, nada de rótulos em caixa alta acima de títulos nem separadores "·". Listas com divisórias usam `cardShell` (sem padding); blocos simples usam `card`. Não sobrescreva o padding de `card` com `p-0`.
- Nos testes, o texto "Pergunta n de N" aparece duas vezes (na barra e na região `aria-live`). Use `/^Pergunta \d+ de \d+$/`. Seletores por nome precisam de `exact: true` quando o texto pode aparecer dentro de alguma pergunta (ex.: "Revisão").

## Banco de perguntas (`src/data/questions.json`)

- 30 perguntas por nível, com 40–60% de verdadeiras e pelo menos 3 por subtema. IDs no formato `beg-`/`int-`/`adv-` + 3 dígitos. O `validate:questions` confere tudo isso.
- **Confira cada resposta na documentação atual antes de editar.** O índice das páginas está em `https://code.claude.com/docs/llms.txt`, e cada página tem versão em markdown com o sufixo `.md`. Não confie na memória. Use em `sourceUrl` a URL da página sem `.md` e atualize `lastVerified`.
- Evite o que muda com frequência: preços, limites numéricos, nomes de modelos ou planos, o modo de permissão padrão e a ordem exata do ciclo do Shift+Tab. As falsas devem ser erros plausíveis que a documentação contradiz explicitamente.
