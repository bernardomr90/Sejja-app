# SEJJA App

App da SEJJA, academia boutique de jiu-jitsu e yoga na Lagoa, Rio de Janeiro
(Rua Frei Leandro, 21). Assinatura: "Jiu-jítsu no centro e além".

## Regras do produto

- **App web instalável (PWA), pensado primeiro para celular.** Toda tela é desenhada
  para ~390px de largura; desktop apenas centraliza a coluna (máx. 480px).
- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS. Deploy na Vercel.
- **Idioma e tom:** português do Brasil. Tom direto e sóbrio, para público adulto
  (executivos, advogados, empreendedores, 25–50 anos). Sem gírias, sem exclamações em
  excesso, sem emojis. A marca "não mente nem conta vantagens".
- **Foco do app: diário de aulas.** O professor registra o que ensinou em cada aula
  (tema, explicação, posições e link do vídeo no YouTube). O aluno vê o que aprendeu,
  assiste ao vídeo, faz anotações e, se faltou, consulta depois o que perdeu.
- **Next Fit é o sistema de gestão.** Pagamento, contratos, check-in, **presenças,
  graduação e graus** ficam só no Next Fit (não há API pública; não duplicar lançamentos).
  O app **não** refaz nada disso. No máximo, aponta para o Next Fit.
- **Vocabulário da casa** (use sempre estes termos):
  - **Método Raiz:** a metodologia/currículo técnico da SEJJA.
  - **Graus:** as etapas de progressão dentro de cada faixa.
  - **Código SEJJA:** os princípios da casa, sempre no formato "Seja X"
    (ex.: Seja Presente, Seja Constante).

## Fase atual

**Hoje o app publicado é um protótipo para demonstração aos sócios** (não está aberto aos
alunos). Sem as variáveis do Supabase, ele roda em **modo demonstração**
(`src/lib/demo.ts`): entrada sem código com escolha de perfil (aluno ou
professor; o professor da demonstração entra como `admin` e vê tudo, inclusive Acessos), tudo salvo no próprio aparelho e conteúdo de exemplo fictício em
`src/data/demo-content.ts` (usado só nesse modo, nunca no banco). Os exemplos seguem o programa de
16 semanas (uma aula por semana do ciclo atual, até hoje; conteúdo gravado nos Ciclos 1 e 2; dois bônus de exemplo) e têm versão (`DEMO_VERSION`): ao
mudá-la, os aparelhos trocam os exemplos e mantêm o que foi criado neles. Em /conta há
"Recomeçar demonstração". Cada função de `src/lib/data.ts` escolhe entre Supabase e
demonstração (`isDemo`); toda função nova precisa dos dois caminhos.
O modo real abaixo já está pronto e só liga quando as variáveis forem cadastradas na Vercel.

Modo real (Fase 2, quando for aberto aos alunos): **login e banco de dados no Supabase** (plano gratuito,
região São Paulo). O banco está em `supabase/schema.sql` (rodar no SQL Editor; o arquivo
é idempotente) e o passo a passo de configuração em `supabase/README.md`.
- **Acesso:** só entra quem está em `allowed_emails` (um gatilho em `auth.users` recusa o
  resto). Login sem senha, por **código de 6 dígitos** enviado por e-mail (o link mágico
  não funciona no app instalado no iPhone). Papéis: `aluno`, `professor`, `admin`.
  A administração (Luiza) gerencia a lista na aba Professor > Acessos.
- **Permissões ficam no banco (RLS).** O cliente usa só a chave pública `anon`; nunca use
  nem peça a `service_role`. Toda tabela nova precisa de RLS e políticas.
- **Dados:** `src/lib/data.ts` (Supabase + React Query) expõe os hooks usados pelas telas.
  O estado de login fica em `src/components/AuthProvider.tsx`. Variáveis de ambiente:
  `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (sem elas, modo
  demonstração).
- **Configuração da casa** (academia, turmas, professores, grade semanal, Código Sejja)
  fica em `src/data/config.ts`; o Código Sejja oficial são os 12 fundamentos do quadro da
  academia (um por semana no Início; lista completa em Manual > Código de ética); a grade é a
  oficial de jiu-jítsu adulto (Kids e Yoga ficam fora) e muda só editando `schedule`, sem tela
  de edição; tipos em `src/data/types.ts`. Telas não têm dados fixos.
- **Conteúdo nasce no app:** o professor registra a aula (um tema pode valer para vários
  dias e turmas), e cada posição nova entra na biblioteca do Método Raiz. Não carregar
  posições ou aulas inventadas no banco.
- **Pesquisa de satisfação:** por aula (um toque: entendi bem / em parte / não entendi,
  com as posições confusas) e mensal da academia (NPS + perguntas abertas). Professores
  só veem agregados pelas views; o nome do aluno só aparece se ele autorizar contato.
  Comparação entre professores: só admin.
- **Aviso aos alunos:** pelo WhatsApp da turma (botão com mensagem pronta), não por push.
- **Programa gravado com antecedência, por ciclo:** cada ciclo de 16 semanas tem conteúdo
  próprio por semana (explicação, posições e vídeos), que o professor grava antes, inclusive
  para ciclos futuros ("Copiar do Ciclo N−1" reaproveita a mesma semana do ciclo anterior).
  Tabelas `program_content`, `program_content_positions`, `program_content_videos` (chave
  ciclo + semana); RPC `save_program_week`. Numeração: o ciclo que começou em 2/11/2026 é o
  **Ciclo 2** (`programStartCycle`); o Ciclo 1 foi de 13/07 a 31/10/2026. A semana n do
  ciclo c abre para os alunos na segunda-feira dela, às 06:00 do Rio, e fica aberta: ciclos
  concluídos continuam disponíveis para consulta; os futuros ficam fechados. A regra está em
  `program_week_open(c, n)` (schema.sql) e em `releaseOf` / `isReleased`
  (`src/lib/program.ts`); as duas precisam bater. O RLS esconde do aluno as semanas fechadas
  e as posições que só aparecem nelas. O Diário por data continua, para registrar o que
  mudou em cada aula.
- **Posição bônus:** conteúdo extra, fora do programa, que o professor lança quando quiser
  (Aulas > Bônus), na hora ou programado para data e hora. Fica salvo para sempre; o mais
  recente aparece no Início como "Novo" por 7 dias. Antes de liberar, o aluno vê só
  "Posição bônus" com cadeado, sem nome nem data (o banco não entrega nada de bônus
  fechado). Tabelas `bonuses`, `bonus_positions`, `bonus_videos`; RPC `save_bonus`; o RLS
  libera ao aluno quando `release_at <= now()`, inclusive as posições.
- **Vídeos:** o professor sobe o vídeo no YouTube da SEJJA como "não listado" e cola o
  link; o app só guarda o link e incorpora o player (`src/lib/youtube.ts`). Custo zero.
- "Hoje" é sempre a data do Rio (`America/Sao_Paulo`), calculada no aparelho.
- Nunca use dados reais de alunos em código, testes ou exemplos.

## Identidade visual (manual da marca, OKNI e Luiza Aché, jul/2026)

- Minimalista, essencial, escola suíça. Preto, branco e cinzas, com o verde como
  único destaque.
- Cores (tokens em `src/app/globals.css`):
  - Preto `#000000`, Branco `#FFFFFF`
  - Grafite `#2A2C2B` (Pantone Black 7C)
  - Cinza quente `#A8A49E` (Pantone Warm Gray 4C)
  - **Destaque: verde `#8A9A90` (Pantone 5645)**
- Tipografia da marca: Juturu (texto) e Helvotype (títulos). Enquanto os arquivos
  não estão no projeto, usamos Inter via `next/font` (variável `--font-sans`).
- Símbolo: dois "J" espelhados formando um tatame (`src/components/Logo.tsx`;
  PNGs oficiais em `public/brand/`).

## Estrutura

- `src/app/`: rotas `/entrar` (login), `/conta` (minha conta), `/` (Início), `/aulas` (diário e, em
  `?ver=programa`, o programa de 16 semanas do Método Raiz: `src/data/program.ts`, semana 01 de
  referência em 2/11/2026, sem pausa em recesso), `/aulas/ver?id=` (aula),
  `/aulas/semana?c=&n=` (conteúdo gravado de uma semana de um ciclo, com cadeado até liberar;
  sem `c`, o ciclo atual), `/aulas?ver=bonus` e `/aulas/bonus?id=` (posições bônus),
  `/tecnicas` (biblioteca do Método Raiz), `/caderno` (anotações e favoritos),
  `/manual` (Manual do aluno: Código SEJJA, conduta, ética, regras do tatame e graduação;
  aba só para alunos; textos em `src/data/manual.ts`, preenchidos quando os sócios enviarem;
  faixas e graus da IBJJF em `src/data/graduation.ts`, desenhadas em `Belt.tsx`; só referência,
  o registro da graduação continua no Next Fit),
  `/professor` (abas Aulas, Dúvidas, Pesquisa e Acessos), além de `manifest.ts` (PWA).
- `src/components/`: componentes de UI reutilizáveis.
- `src/data/`: tipos e configuração da casa.
- `src/lib/`: Supabase e dados, datas, grade, WhatsApp e YouTube.
- `supabase/`: banco (`schema.sql`) e guia de configuração.
- `public/sw.js`: service worker mínimo (cache do app shell).

## Comandos

- `npm run dev`: desenvolvimento
- `npm run build`: build de produção (rodar antes de cada commit)
- `npm run lint`: checagem de tipos (`tsc --noEmit`)
