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
  - **Método SEJJA:** a metodologia/currículo técnico da SEJJA.
  - **Graus:** as etapas de progressão dentro de cada faixa.
  - **Código SEJJA:** os princípios da casa, sempre no formato "Seja X"
    (ex.: Seja Presente, Seja Constante).

## Fase atual

**O app publicado está no modo real, com o banco ligado** (Supabase, desde 29/12/2026): login por
código, dados compartilhados entre todos os aparelhos e o conteúdo do protótipo já importado.
O envio do código usa o SMTP do Gmail da SEJJA (a troca para o Resend com o domínio sejja.com.br
fica para depois). **Os dados no banco são reais:** mudança de estrutura vai em
`supabase/schema.sql` (idempotente) e o trecho novo é passado ao Bernardo para rodar no SQL Editor;
nunca mandar comando que apague dados.

Sem as variáveis do Supabase (ambiente local, testes), o app roda em **modo demonstração**
(`src/lib/demo.ts`): entrada sem código com escolha de perfil (aluno ou
professor; o professor da demonstração entra como `admin` e vê tudo, inclusive Acessos), tudo salvo no próprio aparelho e conteúdo de exemplo fictício em
`src/data/demo-content.ts` (usado só nesse modo, nunca no banco). **Sem conteúdo técnico
inventado:** diário, programa e bônus começam vazios para os professores gravarem; ficam só os
nomes dos Fundamentos, a lista de acessos e a pesquisa mensal de exemplo. Os exemplos têm versão
(`DEMO_VERSION`): ao mudá-la, os aparelhos trocam os exemplos e mantêm o que foi criado neles. Em /conta há
"Recomeçar demonstração". Cada função de `src/lib/data.ts` escolhe entre Supabase e
demonstração (`isDemo`); toda função nova precisa dos dois caminhos.
A passagem do protótipo para o banco foi feita por `src/lib/transfer.ts` (exportar em /conta no
modo demonstração, `ExportContent`; importar em Professor > Aulas com o banco ligado,
`ImportContent`, sem sobrescrever nem duplicar).

Modo real: **login e banco de dados no Supabase** (plano gratuito,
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
  oficial de jiu-jítsu adulto (Kids e Yoga ficam fora), com o professor de cada turma, e muda só
  editando `schedule`, sem tela de edição. Professores: Bernardo Ribeiro, Luiza Duarte, Matheus
  Nascimento, Ana Tanganelli e Fernando Portella. Almoço às 12:10; o Open Mat das 20:30 foi unido
  à aula anterior (até 21:00), e o de sábado às 09:10 continua; tipos em `src/data/types.ts`. Telas não têm dados fixos.
- **Conteúdo nasce no app:** o professor registra a aula (um tema pode valer para vários
  dias e turmas), e cada posição nova entra na biblioteca do Método SEJJA. Não carregar
  posições ou aulas inventadas no banco. Única carga, a pedido dos sócios: os **nomes** dos
  Fundamentos (Postura e base, Fuga de quadril, Levantada técnica, Rolamento, Queda para trás),
  sem passos nem vídeo.
- **Técnicas tem duas partes:** **Fundamentos** (posições básicas fixas para o aluno novo,
  sempre abertas, em ordem; o professor edita e inclui novos; tabela `fundamentals`, RPC
  `save_fundamental`) (o professor grava em Professor > Aulas > Gravar fundamento, `FundamentalsAdmin`,
  ou em Técnicas > Fundamentos) e **Do ciclo** (as posições das aulas do programa, do diário e dos bônus).
- **Pesquisa de satisfação:** por aula (um toque: entendi bem / em parte / não entendi,
  com as posições confusas) e mensal da academia (NPS + perguntas abertas). Professores
  só veem agregados pelas views; o nome do aluno só aparece se ele autorizar contato.
  Comparação entre professores: só admin.
- **Aviso aos alunos:** pelo WhatsApp da turma (botão com mensagem pronta), não por push.
  No iPhone, link nunca abre o app instalado (abre no navegador, com login separado): a mensagem
  orienta a abrir pelo ícone, /entrar no navegador mostra esse aviso (`InstalledHint`) e, depois do
  login, o `AuthGate` volta à página do link (`sejja.volta` no sessionStorage).
- **Dúvidas ao professor:** o aluno pergunta na página da aula do Diário, de cada aula aberta do
  programa e de cada bônus liberado (tabela `questions`, com uma origem só: `lesson_id`,
  `program_lesson_id` ou `bonus_id`). Só o professor vê a dúvida; a resposta pode virar pública,
  sem o nome do aluno. **Avisos só dentro do app, sem push:** no Início, o aluno vê "Sua dúvida
  foi respondida" até abrir o Caderno (seção Minhas dúvidas) ou a página da aula
  (`answer_seen_at`, RPC `mark_answers_seen`; resposta editada avisa de novo), e o professor vê
  "N dúvidas sem resposta", com link para Professor > Dúvidas.
- **Programa gravado com antecedência, por ciclo:** cada ciclo de 16 semanas tem **3 aulas por
  semana**, gravadas antes pelo professor (título, explicação, posições e vídeos), inclusive para
  ciclos futuros ("Copiar do Ciclo N−1" reaproveita a mesma aula do ciclo anterior):
  **Aula 1** segunda e terça, **Aula 2** quarta e quinta, **Aula 3** sexta; sábado é Open Mat,
  sem aula nova. Cada aula vale para todas as turmas dos seus dias (`programLessons` em
  `src/data/program.ts`). Tabelas `program_lessons`, `program_lesson_positions`,
  `program_lesson_videos` (chave ciclo + semana + aula); RPC `save_program_lesson`.
  Numeração: o ciclo que começou em 2/11/2026 é o **Ciclo 1** (`programStartCycle`), o
  primeiro; não há ciclo antes dele (aulas do Diário com data anterior ficam sem semana do
  programa). Semanas que já passaram abrem assim que a aula é salva.
- **Registrar aula (Diário):** o formulário mostra a semana do programa de cada data, tem um seletor
  "Semana do programa" (tema e datas) que move as datas para a semana escolhida e, ao digitar um tema
  do ciclo, sugere ir para a semana dele (`weeksForPicker`, `weeksMatching` em `src/lib/program.ts`).
- **Liberação de cada aula:** no fim do último dia dela, quando termina o último horário da
  grade naquele dia (hoje: Aula 1 terça 21:00, Aula 2 quinta 21:00, Aula 3 sexta 20:30). O app
  calcula (`lessonReleaseOf` em `src/lib/program.ts`) e grava em `release_at` ao salvar; o RLS
  compara com `now()` e esconde do aluno as aulas fechadas e as posições que só aparecem nelas.
  Mudança na grade vale para as aulas salvas depois. Depois de aberta, a aula fica aberta:
  ciclos concluídos continuam para consulta; os futuros ficam fechados. O Diário por data
  continua, para registrar o que mudou em cada aula.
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
- Logotipo: a palavra SEJJA no desenho oficial, nunca digitada em fonte (`Logotype` em
  `src/components/Logo.tsx`; SVGs em `public/brand/sejja-logotipo-*.svg`).
- Símbolo: dois "J" espelhados formando um tatame (`src/components/Logo.tsx`;
  PNGs oficiais em `public/brand/`).

## Estrutura

- `src/app/`: rotas `/entrar` (login), `/conta` (minha conta), `/` (Início), `/aulas` (diário e, em
  `?ver=programa` (com `&ciclo=N` para outro ciclo; o Ciclo 1 é o primeiro), o programa de 16 semanas do Método SEJJA: `src/data/program.ts`, semana 01 de
  referência em 2/11/2026, sem pausa em recesso), `/aulas/ver?id=` (aula),
  `/aulas/semana?c=&n=` (as 3 aulas gravadas de uma semana de um ciclo, cada uma com cadeado até
  liberar; sem `c`, o ciclo atual), `/aulas?ver=bonus` e `/aulas/bonus?id=` (posições bônus),
  `/tecnicas` (biblioteca do Método SEJJA: Fundamentos | Do ciclo), `/caderno` (minhas dúvidas, anotações e favoritos),
  `/manual` (Manual do aluno: Código de ética (Código SEJJA), regras do tatame, faixas e graus,
  e graduação na SEJJA; aba só para alunos; textos em `src/data/manual.ts`;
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
