# Quiz Claude Code — Verdadeiro ou Falso

Quiz web gratuito, em português, com afirmações de **Verdadeiro ou Falso** sobre o [Claude Code](https://code.claude.com/docs). Você escolhe um nível, responde 10 perguntas e, a cada erro, vê na hora a resposta correta, a explicação e o link para a documentação oficial. No final, há uma revisão completa, e você pode salvar o resultado com um nickname.

| Nível | Temas |
|---|---|
| Iniciante | O que é, onde roda, casos de uso, planos, segurança, chat vs. agente |
| Intermediário | CLAUDE.md, comandos slash, permissões e plan mode, contexto, git, atalhos |
| Avançado | Hooks, MCP, subagents, skills e plugins, settings, headless/SDK/CI, worktrees |

> Projeto não oficial, criado pela comunidade. Não é afiliado à Anthropic.

## Stack

Next.js (App Router, export estático), TypeScript, Tailwind CSS, Zod, Vitest + React Testing Library e Playwright. Não há backend: os recordes e os resultados ficam só no `localStorage` do navegador.

## Desenvolvimento

```bash
npm install
npm run dev                  # http://localhost:3000
npm run lint                 # ESLint + Prettier
npm run typecheck
npm test                     # testes unitários e de componentes
npm run validate:questions   # valida o banco de perguntas
npm run build                # gera o site estático em out/
npm run test:e2e             # Playwright (rode o build antes)
npm run lighthouse           # Lighthouse CI (rode o build antes)
```

Na primeira vez, instale o navegador dos testes E2E com `npx playwright install chromium`.

## Contribuindo com perguntas

As perguntas ficam em [`src/data/questions.json`](src/data/questions.json). Cada uma precisa:

- ser objetiva, com uma única resposta defensável; as falsas devem ser erros plausíveis, não absurdos;
- ter uma explicação de 2 a 4 frases dizendo **por que** é verdadeira ou falsa;
- ter `sourceUrl` apontando para a página da documentação oficial que confirma a resposta e `lastVerified` com a data em que foi conferida;
- evitar preços, limites numéricos e nomes de versões de modelos.

Os temas válidos de cada nível estão em [`src/lib/levels.ts`](src/lib/levels.ts). Rode `npm run validate:questions` antes de abrir o PR: ele confere o schema, os IDs, as 30 perguntas por nível, o equilíbrio entre verdadeiras e falsas e a cobertura de temas.

## Deploy

O `npm run build` gera um site estático em `out/`, que pode ser publicado em qualquer host estático. O alvo previsto no PRD é a Vercel, com preview por PR e produção na branch `main`:

1. Importe o repositório em [vercel.com/new](https://vercel.com/new). O preset Next.js é detectado automaticamente e publica o `out/`.
2. Em **Settings → Environment Variables**, defina `NEXT_PUBLIC_SITE_URL` com a URL pública, para que a imagem Open Graph use o endereço certo.
3. A integração com o GitHub cria um preview para cada PR e publica em produção a cada push na `main`.
# quiz_claude_code
