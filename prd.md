# PRD — Quiz Claude Code (Verdadeiro ou Falso)

> Documento de requisitos de produto, para ser usado pelo Claude Code na construção do projeto.
> Versão: 1.0 · Data: 2026-12-15 · Status: aprovado para desenvolvimento (MVP)

---

## 1. Visão geral

Um quiz web gratuito e aberto, em **português (pt-BR)**, com perguntas de **Verdadeiro ou Falso** sobre o **Claude Code**, a ferramenta de programação agêntica da Anthropic. O usuário escolhe um nível (Iniciante, Intermediário ou Avançado) e responde 10 perguntas. **Ao errar uma pergunta, vê na hora a resposta correta e a explicação.** Ao final, vê sua nota, uma revisão completa com links para a documentação oficial e pode **salvar o resultado com um nickname**.

O foco é **aprendizado**: cada pergunta é uma pequena lição. Errar deve ensinar algo.

## 2. Problema e oportunidade

- O Claude Code evolui rápido e tem muitos recursos (CLAUDE.md, plan mode, hooks, MCP, subagents, skills, SDK...). Iniciantes não sabem por onde começar, e usuários intermediários desconhecem recursos avançados.
- O conteúdo em português é escasso.
- Um quiz curto (2–4 minutos) e compartilhável é um formato leve para descobrir lacunas de conhecimento e direcionar para a documentação oficial.

## 3. Objetivos

| Objetivo | Como medir |
|---|---|
| Ensinar conceitos do Claude Code do básico ao avançado | % de usuários que clicam em pelo menos 1 link de documentação na revisão |
| Partidas curtas e fáceis de terminar | Taxa de conclusão de partidas ≥ 70% |
| Incentivar repetição e progressão | % de usuários que jogam mais de um nível ou repetem um nível |
| Conteúdo correto e atualizado | 0 perguntas com resposta incorreta reportadas; revisão do banco a cada release relevante do Claude Code |

> Métricas de uso dependem de analytics (ver seção 12, opcional no MVP).

### Fora de escopo (MVP)
- Login / contas de usuário.
- Backend próprio (servidor, Route Handlers). O ranking global usa o Supabase direto do navegador (ver §11.2).
- Moderação de nicknames do ranking.
- Certificados.
- Cronômetro / limite de tempo.
- Outros idiomas além do pt-BR.
- Outros formatos de pergunta (múltipla escolha, etc.).
- Painel administrativo para editar perguntas (o banco é editado via arquivo JSON no repositório).

## 4. Público-alvo

**Comunidade aberta**: qualquer pessoa interessada em Claude Code.

| Persona | Perfil | Nível indicado |
|---|---|---|
| Gestora / pessoa de negócio | Quer entender o que é o Claude Code, onde roda, para quem serve, segurança e custos | Iniciante |
| Dev começando a usar | Já instalou, usa no dia a dia, quer dominar comandos e fluxo | Intermediário |
| Dev avançado / tech lead | Quer automatizar e estender: hooks, MCP, subagents, SDK, CI | Avançado |

## 5. Níveis e temas

A dificuldade acompanha a profundidade técnica do tema (**progressão por tema**):

### 5.1 Iniciante — Negócio e conceitos
- O que é o Claude Code (agente de programação que lê/edita arquivos e executa comandos).
- Onde roda: terminal (CLI), app desktop, web, extensões de IDE (VS Code, JetBrains).
- Para quem é e casos de uso (entender codebases, corrigir bugs, escrever testes, refatorar, documentação).
- Planos e acesso (assinaturas Claude Pro/Max/Team/Enterprise, API/Console) — em termos gerais, **sem valores de preço** (mudam com frequência).
- Segurança e controle: o usuário aprova ações, permissões, o que o Claude pode ou não fazer sem confirmação.
- Diferença entre Claude (chat) e Claude Code (agente).

### 5.2 Intermediário — Uso do dia a dia
- `CLAUDE.md` (memória do projeto, níveis de projeto/usuário).
- Comandos slash comuns (`/clear`, `/compact`, `/help`, `/init`, `/model`, etc.).
- Modos de permissão e plan mode.
- Gestão de contexto (janela de contexto, compactação, sessões, retomar conversa).
- Integração com git (commits, PRs, branches).
- Atalhos e entrada de dados (mencionar arquivos com `@`, colar imagens, etc.).

### 5.3 Avançado — Extensão e automação
- Hooks (eventos como `PreToolUse`, `PostToolUse`, configurados em `settings.json`).
- MCP (Model Context Protocol) servers.
- Subagents (contexto próprio, delegação de tarefas).
- Skills e plugins.
- Arquivos de configuração (`settings.json`, hierarquia usuário/projeto/local, regras de permissão allow/deny).
- Modo headless (`claude -p`), Claude Agent SDK, uso em CI/CD (ex.: GitHub Actions).
- Git worktrees para sessões paralelas.

## 6. Experiência do usuário

### 6.1 Fluxo principal

```
[Home] → escolhe nível → [Partida: 10 perguntas, 1 por tela, feedback após cada resposta] → [Resultado + Revisão + Salvar com nickname] → Jogar novamente / Outro nível / Home
```

1. **Home**
   - Título, subtítulo curto explicando o quiz ("10 perguntas de Verdadeiro ou Falso. Aprenda com as explicações no final.").
   - 3 cards de nível (Iniciante, Intermediário, Avançado) com descrição dos temas e **melhor nota salva** de cada nível (se existir).
   - Seção **"Resultados salvos"** (exibida só se houver algum): lista dos últimos 10 resultados salvos neste navegador, com nickname, nível, nota e data, ordenados do mais recente para o mais antigo.
   - Rodapé com aviso: "Projeto não oficial, criado pela comunidade. Não é afiliado à Anthropic." e link para a documentação oficial.
2. **Partida**
   - Indicador de progresso ("Pergunta 3 de 10" + barra).
   - Texto da afirmação em destaque.
   - Dois botões grandes: **Verdadeiro** e **Falso**.
   - Ao responder, os botões ficam bloqueados (a resposta não pode ser alterada) e aparece um **painel de feedback** logo abaixo da afirmação:
     - **Acerto**: ícone ✓ + "Correto!" em verde. A explicação fica disponível em um link expansível "Ver explicação" (fechado por padrão).
     - **Erro**: ícone ✗ + "Incorreto" em vermelho, **"Resposta correta: Verdadeiro/Falso"** em destaque, a **explicação** (2–4 frases) já visível e o link "Saiba mais" para a documentação oficial.
   - O usuário avança manualmente pelo botão "Próxima pergunta" (não há avanço automático, para dar tempo de ler a explicação). O foco do teclado vai para esse botão após a resposta.
   - Na última pergunta, o botão passa a ser "Ver resultado".
   - Botão "Sair" com confirmação ("Seu progresso nesta partida será perdido").
3. **Resultado**
   - Nota: "7/10 (70%)" e mensagem por faixa (ver regras de negócio).
   - Indicação se é novo recorde do nível.
   - **Revisão completa**: lista das 10 perguntas com resposta do usuário, resposta correta, ícone de acerto/erro, explicação (2–4 frases) e link "Saiba mais" para a documentação oficial.
   - Filtro na revisão: "Todas" / "Só erros".
   - **Salvar resultado com nickname** (opcional, logo abaixo da nota):
     - Campo de texto "Seu nickname" pré-preenchido com o último nickname usado (se houver) + botão "Salvar resultado".
     - Ao salvar, mostra confirmação ("Resultado salvo!") e o campo/botão ficam desabilitados (cada partida só pode ser salva uma vez).
     - Salvar é opcional: o usuário pode sair sem salvar. A melhor nota do nível é atualizada independentemente de salvar (ver regras de negócio).
     - Caixa "Publicar no ranking global (o nickname fica público)", **desmarcada por padrão** e exibida só quando o ranking está configurado. Se marcada, a nota é enviada ao ranking junto com o salvamento local; falha no envio mostra aviso, mas o resultado continua salvo no navegador.
   - Ações: "Jogar novamente (mesmo nível)", "Escolher outro nível".

### 6.2 Estilo visual
- **Clean / moderno**: fundo claro, cards com cantos arredondados e sombra leve, tipografia sans-serif (ex.: Inter via `next/font`), cores suaves.
- Cor de destaque inspirada em tons terrosos/laranja (ex.: `#D97757`), sem usar logotipos ou marcas registradas da Anthropic.
- Verde para acerto e vermelho para erro, **sempre acompanhados de ícone e texto** (não depender só de cor).
- Layout **mobile-first**, responsivo até desktop (largura máxima de conteúdo ~720px).
- Microanimações sutis na troca de perguntas (respeitando `prefers-reduced-motion`).

## 7. Requisitos funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RF-01 | Exibir Home com os 3 níveis e a melhor nota salva de cada um | Must |
| RF-02 | Ao iniciar, sortear 10 perguntas aleatórias e não repetidas do nível escolhido | Must |
| RF-03 | Balancear o sorteio: entre 4 e 6 respostas "Verdadeiro" por partida | Should |
| RF-04 | Exibir uma pergunta por vez com botões Verdadeiro/Falso | Must |
| RF-05 | Após cada resposta, mostrar feedback imediato; em caso de erro, exibir a resposta correta, a explicação e o link da doc | Must |
| RF-06 | Mostrar progresso (n de 10) | Must |
| RF-07 | Bloquear alteração da resposta após respondida; avançar só pelo botão "Próxima pergunta" | Must |
| RF-08 | Calcular nota e mostrar tela de resultado com mensagem por faixa | Must |
| RF-09 | Revisão com resposta do usuário, gabarito, explicação e link da doc | Must |
| RF-10 | Filtro "Só erros" na revisão | Should |
| RF-11 | Salvar no `localStorage` a melhor nota e a data por nível, e número de partidas jogadas | Must |
| RF-12 | Botão "Limpar histórico" na Home (com confirmação) — apaga recordes e resultados salvos | Should |
| RF-16 | Na tela de resultado, permitir salvar o resultado com um nickname (opcional, uma vez por partida) | Must |
| RF-17 | Lembrar o último nickname usado e pré-preencher o campo | Should |
| RF-18 | Exibir na Home a lista "Resultados salvos" (últimos 10) com nickname, nível, nota e data | Must |
| RF-13 | Confirmação ao sair no meio da partida | Should |
| RF-14 | Suporte completo a teclado: `V`/`←` = Verdadeiro, `F`/`→` = Falso, `Enter` para avançar no resultado | Should |
| RF-15 | Página 404 amigável | Could |
| RF-19 | Ranking global em `/ranking/`: as 10 melhores notas de cada nível, uma por nickname (a melhor), empate desfeito por quem chegou primeiro; publicação opt-in ao salvar o resultado; link na Home | Should |

## 8. Regras de negócio

- **Pontuação**: 1 ponto por acerto, 0 por erro. Nota = acertos / 10.
- **Faixas de mensagem**:
  - 0–4: "Bom começo! Confira as explicações abaixo e tente de novo."
  - 5–7: "Mandou bem! Revise os erros para fechar as lacunas."
  - 8–9: "Excelente! Você conhece bem o Claude Code."
  - 10: "Perfeito! Que tal tentar o próximo nível?" (com botão para o próximo nível, se houver)
- **Recorde**: atualiza a melhor nota do nível somente se a nova nota for estritamente maior.
- **Sorteio**: aleatório a cada partida (Fisher–Yates). Evitar, quando possível, repetir perguntas da partida anterior do mesmo nível (guardar IDs da última partida no `localStorage`).
- **Partida incompleta** não é salva nem conta no histórico.
- **Feedback**: a resposta é definitiva após o clique. A pontuação é calculada a partir das respostas registradas, independente de o usuário abrir ou não a explicação.
- **Nickname**:
  - Obrigatório apenas para salvar o resultado; 2 a 20 caracteres após remover espaços nas pontas; letras (com acento), números, espaço, `_` e `-`.
  - Mensagens de validação inline (ex.: "O nickname deve ter entre 2 e 20 caracteres").
  - Não é identificador único nem conta: é apenas um rótulo local. Não há verificação de duplicidade.
  - Renderizado sempre como texto (nunca como HTML), para evitar injeção.
- **Resultados salvos**: guardados apenas no `localStorage`, limite de 50 registros (os mais antigos são descartados). A Home exibe os 10 mais recentes.
- O recorde por nível (RF-11) é atualizado ao finalizar a partida, mesmo que o resultado não seja salvo com nickname.
- O jogo não persiste uma partida em andamento ao recarregar a página (MVP).

## 9. Conteúdo: banco de perguntas

### 9.1 Volume
- **~90 perguntas**: 30 por nível.
- Distribuição aproximada de 50% verdadeiras / 50% falsas por nível.
- Cobrir todos os subtemas listados na seção 5 (mínimo de 3 perguntas por subtema).

### 9.2 Regras de redação
- Afirmações **objetivas, sem ambiguidade**, com uma única resposta defensável.
- Evitar pegadinhas de palavra ("sempre", "nunca", "apenas") a não ser que a afirmação seja intencional e a explicação deixe claro o porquê.
- Evitar fatos que mudam com frequência (preços, limites numéricos, nomes de versões de modelos). Se inevitável, preencher `lastVerified`.
- Afirmações falsas devem ser **plausíveis** (erros comuns de entendimento), não absurdas.
- Explicação de 2–4 frases, em tom didático, explicando **por que** é verdadeiro/falso.
- Toda pergunta deve ter `sourceUrl` apontando para a documentação oficial (`https://docs.anthropic.com/...` / `https://code.claude.com/docs/...`).
- **Toda resposta deve ser verificada na documentação oficial** antes de entrar no banco. Ao gerar as perguntas, o Claude Code deve consultar a documentação atual (via web fetch ou o agente `claude-code-guide`) e não depender apenas de memória.
- Linguagem: pt-BR, termos técnicos mantidos em inglês quando forem nomes de recursos (hooks, subagents, plan mode, etc.).

### 9.3 Schema (arquivo `src/data/questions.json`)

```json
[
  {
    "id": "beg-001",
    "level": "beginner",
    "topic": "o-que-e",
    "statement": "O Claude Code pode ler e editar arquivos e executar comandos no seu projeto.",
    "answer": true,
    "explanation": "O Claude Code é uma ferramenta de programação agêntica: além de conversar, ele age no seu ambiente lendo e editando arquivos e executando comandos, sempre respeitando as permissões que você concede.",
    "sourceUrl": "https://docs.anthropic.com/en/docs/claude-code/overview",
    "lastVerified": "2026-12-15"
  }
]
```

| Campo | Tipo | Regras |
|---|---|---|
| `id` | string | Único. Prefixo `beg-`, `int-`, `adv-` + número de 3 dígitos |
| `level` | `"beginner" \| "intermediate" \| "advanced"` | Obrigatório |
| `topic` | string (slug) | Um dos subtemas da seção 5 |
| `statement` | string | 20–200 caracteres |
| `answer` | boolean | `true` = Verdadeiro |
| `explanation` | string | 60–500 caracteres |
| `sourceUrl` | string (URL https) | Obrigatório |
| `lastVerified` | string (ISO date) | Obrigatório |

O schema deve ser validado com **Zod** em teste automatizado (ver seção 11).

### 9.4 Exemplos de perguntas (referência de tom)

| Nível | Afirmação | Resposta |
|---|---|---|
| Iniciante | O Claude Code só pode ser usado dentro do terminal. | Falso — também há app desktop, versão web e extensões de IDE. |
| Iniciante | Por padrão, o Claude Code pede permissão antes de executar ações potencialmente arriscadas, como rodar comandos. | Verdadeiro |
| Intermediário | O arquivo `CLAUDE.md` é carregado automaticamente como contexto no início da sessão. | Verdadeiro |
| Intermediário | O comando `/clear` apaga os arquivos alterados no projeto. | Falso — ele limpa o histórico da conversa, não os arquivos. |
| Intermediário | No plan mode, o Claude analisa o código e propõe um plano sem editar arquivos. | Verdadeiro |
| Avançado | Hooks são comandos de shell que o Claude Code executa automaticamente em eventos como `PreToolUse` e `PostToolUse`. | Verdadeiro |
| Avançado | Subagents compartilham obrigatoriamente toda a janela de contexto da conversa principal. | Falso — cada subagent tem seu próprio contexto. |
| Avançado | MCP permite conectar o Claude Code a ferramentas e fontes de dados externas. | Verdadeiro |

## 10. Requisitos não funcionais

- **Performance**: Lighthouse ≥ 90 em Performance, Acessibilidade, Boas Práticas e SEO (mobile). Bundle JS inicial enxuto; sem dependências pesadas.
- **Acessibilidade**: WCAG 2.1 AA. Navegação completa por teclado, foco visível, `aria-live` para anunciar troca de pergunta, contraste adequado, botões com rótulos claros, `lang="pt-BR"`.
- **Responsividade**: funcional de 320px até desktop.
- **SEO / compartilhamento**: `metadata` do Next.js com título, descrição e imagem Open Graph estática.
- **Privacidade**: nenhum dado pessoal coletado. Recordes e resultados ficam no `localStorage`; só vão para o ranking global (Supabase) o nickname, o nível, a nota e a data, e apenas quando a pessoa marca a opção de publicar.
- **Compatibilidade**: últimas 2 versões de Chrome, Safari, Firefox e Edge; iOS Safari e Chrome Android.
- **Aviso legal**: deixar claro que é um projeto da comunidade, não oficial, sem uso de logotipos da Anthropic.

## 11. Arquitetura técnica

### 11.1 Stack
| Camada | Escolha |
|---|---|
| Framework | **Next.js** (versão estável mais recente, App Router) |
| Linguagem | TypeScript (strict) |
| Estilo | Tailwind CSS |
| Fonte | Inter via `next/font` |
| Validação de dados | Zod |
| Testes unitários/componentes | Vitest + React Testing Library |
| Testes E2E | Playwright |
| Lint/format | ESLint (config do Next) + Prettier |
| Gerenciador de pacotes | npm |
| Hospedagem | **Vercel** (Netlify compatível) |

### 11.2 Decisões
- **Sem backend próprio**: o banco de perguntas é um JSON importado no build. Toda a lógica roda no cliente.
- Configurar `output: 'export'` (export estático) para que o deploy funcione igual em Vercel ou Netlify.
- **Ranking global com Supabase**, acessado direto do navegador com a chave `anon` (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, embutidas no build), mantendo o export estático. A segurança fica no banco (`supabase/migrations/`): RLS com leitura e inserção públicas, sem update/delete; o cliente só escolhe `nickname`, `level`, `score` e `total` (CHECKs de formato, `score ≤ total`, `total = 10`); o mesmo nickname só envia uma nota por nível a cada 30 s. A view `leaderboard` guarda a melhor nota por nickname e nível. Sem as variáveis, o ranking some da interface e o resto do app funciona igual. Limitação conhecida: sem backend, a nota não é validada no servidor, então é possível enviar notas falsas pela API.
- As páginas de partida/resultado são Client Components (estado interativo); a Home pode ser Server Component com um pequeno Client Component para ler o `localStorage`.
- **Estado da partida**: `useReducer` em um `QuizProvider` (React Context) — sem bibliotecas de estado externas.
- **Persistência**: módulo `lib/storage.ts` com funções tipadas e tolerantes a erro (ex.: `localStorage` indisponível em modo privado → não quebrar o app). Chave versionada: `cc-quiz:v1`.
- Evitar hydration mismatch: ler `localStorage` apenas após montar (`useEffect`).

### 11.3 Rotas

| Rota | Descrição |
|---|---|
| `/` | Home com seleção de nível |
| `/quiz/[level]` | Partida (`level` ∈ beginner, intermediate, advanced; usar `generateStaticParams`) |
| `/quiz/[level]/resultado` | Resultado e revisão (se acessado sem partida finalizada, redirecionar para `/`) |
| `/ranking` | Ranking global por nível (RF-19) |

### 11.4 Estrutura de pastas sugerida

```
/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                      # Home
│   │   ├── not-found.tsx
│   │   └── quiz/[level]/
│   │       ├── page.tsx                  # Partida
│   │       └── resultado/page.tsx        # Resultado
│   ├── components/
│   │   ├── LevelCard.tsx
│   │   ├── QuestionCard.tsx
│   │   ├── AnswerButtons.tsx
│   │   ├── FeedbackPanel.tsx             # acerto/erro, resposta correta, explicação, link
│   │   ├── ProgressBar.tsx
│   │   ├── ScoreSummary.tsx
│   │   ├── SaveResultForm.tsx            # campo de nickname + salvar
│   │   ├── SavedResultsList.tsx          # lista na Home
│   │   ├── ReviewList.tsx
│   │   └── ConfirmDialog.tsx
│   ├── context/QuizProvider.tsx          # useReducer + Context
│   ├── lib/
│   │   ├── quiz.ts                       # sorteio, balanceamento, cálculo de nota, faixas
│   │   ├── storage.ts                    # localStorage tipado e seguro
│   │   ├── levels.ts                     # metadados dos níveis (nome, descrição, temas)
│   │   └── schema.ts                     # schemas Zod + tipos inferidos
│   └── data/questions.json
├── tests/
│   ├── unit/                             # quiz.ts, storage.ts, validação do banco
│   └── e2e/                              # fluxos Playwright
├── public/og-image.png
├── CLAUDE.md                             # instruções do projeto para o Claude Code
├── README.md
└── prd.md
```

### 11.5 Tipos principais

```ts
type Level = 'beginner' | 'intermediate' | 'advanced';

interface Question {
  id: string; level: Level; topic: string; statement: string;
  answer: boolean; explanation: string; sourceUrl: string; lastVerified: string;
}

interface QuizState {
  level: Level;
  questions: Question[];             // 10 sorteadas
  answers: (boolean | null)[];       // resposta do usuário por índice (definitiva após o clique)
  currentIndex: number;
  phase: 'answering' | 'feedback';   // 'feedback' = painel de acerto/erro visível
  status: 'in_progress' | 'finished';
  savedResultId: string | null;      // preenchido após salvar com nickname (impede salvar 2x)
}

interface SavedResult {
  id: string;                        // crypto.randomUUID()
  nickname: string;
  level: Level;
  score: number;                     // 0–10
  total: number;                     // 10
  date: string;                      // ISO
}

interface StoredData {                // localStorage 'cc-quiz:v1'
  levels: Record<Level, { bestScore: number; bestScoreDate: string; plays: number }>;
  lastQuestionIds: Record<Level, string[]>;
  lastNickname: string | null;
  results: SavedResult[];            // máx. 50, mais recente primeiro
}
```

### 11.6 Qualidade e testes
- **Unitários (Vitest)**:
  - `quiz.ts`: sorteio retorna 10 itens únicos do nível; balanceamento 4–6 verdadeiras; cálculo de nota; faixas de mensagem.
  - `storage.ts`: salva recorde só se maior; tolera `localStorage` indisponível/JSON corrompido; salva resultado com nickname; respeita limite de 50 resultados; guarda último nickname.
  - Validação de nickname (Zod): limites de tamanho, caracteres permitidos, `trim`.
  - **Validação do banco**: todas as perguntas passam no schema Zod; IDs únicos; 30 por nível; proporção V/F entre 40–60% por nível; cada nível tem quantidade suficiente para o balanceamento.
- **Componentes (RTL)**: botões respondem a clique e teclado; após resposta errada o `FeedbackPanel` mostra resposta correta, explicação e link; após acerto mostra "Correto!" com explicação recolhida; botões ficam bloqueados após responder; revisão mostra explicação e link; `SaveResultForm` valida nickname e desabilita após salvar.
- **E2E (Playwright)**: jogar uma partida completa em cada nível; errar propositalmente uma pergunta e verificar o feedback; ver resultado; salvar com nickname e ver o registro na Home após recarregar; nickname pré-preenchido na partida seguinte; recorde aparece na Home; filtro "Só erros"; confirmação ao sair.
- Scripts npm: `dev`, `build`, `start`, `lint`, `test`, `test:e2e`, `validate:questions`.

### 11.7 CI/CD
- GitHub Actions em PRs: `npm ci` → `lint` → `test` → `build` → `test:e2e`.
- Deploy automático na Vercel (preview por PR, produção na branch `main`).

## 12. Analytics (opcional, pós-MVP)
- Se adicionado, usar ferramenta sem cookies e respeitosa à privacidade (ex.: Vercel Analytics ou Plausible).
- Eventos: `quiz_start(level)`, `quiz_finish(level, score)`, `doc_link_click(questionId)`.

## 13. Roadmap

| Fase | Entregas |
|---|---|
| **MVP (v1.0)** | Tudo descrito nas seções 6–11 com prioridade Must/Should; 90 perguntas verificadas |
| v1.1 | Compartilhar resultado (texto/imagem para LinkedIn/X, incluindo o nickname), analytics |
| v1.2 | Modo "Revisar erros" (rejogar só perguntas erradas), banco ampliado para 150 perguntas |
| v2.0 | Versão em inglês (i18n), moderação de nicknames e validação das notas no servidor para o ranking global, modo cronometrado |

## 14. Critérios de aceite do MVP

- [ ] Usuário consegue escolher qualquer um dos 3 níveis e completar uma partida de 10 perguntas.
- [ ] Após cada resposta aparece feedback; ao errar, são exibidas a resposta correta, a explicação e o link da documentação antes de seguir para a próxima pergunta.
- [ ] A resposta não pode ser alterada depois de dada.
- [ ] Tela de resultado mostra nota, mensagem por faixa e revisão completa com explicação e link de cada pergunta.
- [ ] Usuário pode salvar o resultado com um nickname válido (uma vez por partida) e vê-lo em "Resultados salvos" na Home após recarregar.
- [ ] Melhor nota por nível persiste após recarregar a página e aparece na Home.
- [ ] Banco com 90 perguntas (30/nível) passando na validação automática.
- [ ] Todas as respostas conferidas contra a documentação oficial (com `lastVerified` preenchido).
- [ ] Jogo totalmente utilizável por teclado e em tela de 320px.
- [ ] Lighthouse ≥ 90 nas 4 categorias (mobile).
- [ ] `lint`, `test`, `build` e `test:e2e` passando no CI.
- [ ] Deploy publicado na Vercel.
- [ ] Aviso de "projeto não oficial" visível na Home.

## 15. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Conteúdo desatualizado (Claude Code muda rápido) | Campo `lastVerified`, evitar números/preços, revisão periódica do banco |
| Perguntas ambíguas ou erradas | Regras de redação, verificação na doc oficial, link de fonte em toda pergunta |
| Confusão com produto oficial | Aviso visível, sem logos/marcas da Anthropic |
| Banco pequeno → partidas repetitivas | Evitar repetir a partida anterior; ampliar banco na v1.2 |

## 16. Instruções para o Claude Code (ordem de construção sugerida)

1. Inicializar o projeto Next.js (App Router, TypeScript, Tailwind, ESLint) na raiz desta pasta e configurar `output: 'export'`.
2. Criar `CLAUDE.md` com comandos do projeto e convenções (pt-BR na UI, TypeScript strict, testes obrigatórios para `lib/`).
3. Implementar `lib/schema.ts`, `lib/quiz.ts`, `lib/storage.ts` com testes unitários.
4. Criar um banco inicial com ~9 perguntas (3 por nível) para desenvolver a UI.
5. Implementar `QuizProvider`, páginas e componentes (Home → Partida → Resultado).
6. Acessibilidade, responsividade e testes E2E.
7. Gerar o banco completo de 90 perguntas **verificando cada uma na documentação oficial atual**; rodar `validate:questions`.
8. Configurar CI (GitHub Actions) e deploy na Vercel.
9. Validar os critérios de aceite da seção 14.
