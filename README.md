# SEJJA App

Diário de aulas da SEJJA: PWA mobile-first em Next.js + TypeScript + Tailwind.

- **Sem variáveis de ambiente:** protótipo para demonstração. Entrada sem código, escolha de
  perfil e dados de exemplo salvos só no aparelho. É assim que o app está publicado hoje.
- **Com as variáveis do Supabase:** app real, com login por código e banco de dados.

```bash
npm install
# opcional: cp .env.example .env.local e preencha para usar o Supabase
npm run dev                  # http://localhost:3000
npm run build
```

- Configuração do Supabase, do e-mail e da Vercel: `supabase/README.md`.
- Regras do projeto: `CLAUDE.md`.
