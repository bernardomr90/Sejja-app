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

Fase 1: protótipo navegável, **sem login e sem banco de dados**. Todos os dados de
exemplo ficam em `src/data/mock.ts` (tipos em `src/data/types.ts`). Telas e componentes
não devem ter dados fixos no código; troque o mock e o app inteiro muda.
O que é criado no app (aulas registradas pelo professor, anotações, favoritos, dúvidas)
fica salvo **no próprio aparelho** via `src/lib/localStore.ts` (localStorage). Na Fase 2,
esse módulo é trocado por API/banco, mantendo os mesmos hooks.
**Vídeos:** o professor sobe o vídeo no YouTube como "não listado" e cola o link na
aula; o app só guarda o link e incorpora o player (`src/lib/youtube.ts`). Escolha feita
para manter custo zero de armazenamento e transmissão.
Login simulado: `/entrar` imita o link por e-mail (Fase 2: Supabase, só e-mails
autorizados). O perfil (aluno/professor) define se a aba Professor aparece.
Nomes de alunos no mock são fictícios. Nunca use dados reais de alunos.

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

- `src/app/`: rotas `/entrar` (login), `/conta` (minha conta), `/` (Início), `/aulas` (diário), `/aulas/ver?id=` (aula),
  `/tecnicas` (biblioteca do Método Raiz), `/caderno` (anotações e favoritos),
  `/professor` (registrar aula, dúvidas), além de `manifest.ts` (PWA).
- `src/components/`: componentes de UI reutilizáveis.
- `src/data/`: tipos e dados de exemplo.
- `src/lib/`: datas, posições e armazenamento local.
- `public/sw.js`: service worker mínimo (cache do app shell).

## Comandos

- `npm run dev`: desenvolvimento
- `npm run build`: build de produção (rodar antes de cada commit)
- `npm run lint`: checagem de tipos (`tsc --noEmit`)
