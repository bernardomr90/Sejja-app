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
- **Next Fit é o sistema de gestão.** Pagamento, contratos e check-in ficam no Next Fit;
  o app **não** refaz nada disso. No máximo, aponta para o Next Fit.
- **Vocabulário da casa** (use sempre estes termos):
  - **Método Raiz:** a metodologia/currículo técnico da SEJJA.
  - **Graus:** as etapas de progressão dentro de cada faixa.
  - **Código SEJJA:** os princípios da casa, sempre no formato "Seja X"
    (ex.: Seja Presente, Seja Constante).

## Fase atual

Fase 1: protótipo navegável, **sem login e sem banco de dados**. Todos os dados de
exemplo ficam em `src/data/mock.ts` (tipos em `src/data/types.ts`). Telas e componentes
não devem ter dados fixos no código; troque o mock e o app inteiro muda.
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

- `src/app/`: rotas `/` (Início), `/grau` (Meu Grau), `/aula` (Aula da Semana),
  `/treinos` (Treinos), `/professor` (Professor), além de `manifest.ts` (PWA).
- `src/components/`: componentes de UI reutilizáveis.
- `src/data/`: tipos e dados de exemplo.
- `public/sw.js`: service worker mínimo (cache do app shell).

## Comandos

- `npm run dev`: desenvolvimento
- `npm run build`: build de produção (rodar antes de cada commit)
- `npm run lint`: checagem de tipos (`tsc --noEmit`)
