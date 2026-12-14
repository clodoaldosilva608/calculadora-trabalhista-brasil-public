# Calculadora Trabalhista Brasil

![Banner da Calculadora Trabalhista Brasil](https://clodoaldo.vercel.app/assets/apps/app-calc-trabalhista.jpg)

**Rescisão sem susto** — calcule rescisão, férias, 13º e verbas CLT com
clareza, antes de assinar qualquer papel.

- **App no ar:** https://rescisaotrabalhista.vercel.app/
- **Portfólio do autor:** https://clodoaldo.vercel.app
- **Status:** lançado · **Licença:** proprietária (source-available), ver
  [LICENSE](LICENSE)

> Know your severance before you sign — estimate Brazilian CLT severance,
> vacation and 13th-salary amounts clearly, before signing anything. The
> product is specific to Brazilian labor law; the interface is in PT-BR.

## O que o app faz

- **Calculadora de rescisão CLT** passo a passo: dados do contrato, tipo de
  rescisão (sem justa causa, justa causa, pedido de demissão, acordo mútuo),
  aviso prévio, dados adicionais e resultado detalhado das verbas.
- **Outras calculadoras:** seguro-desemprego, salário líquido, aposentadoria,
  trabalhador doméstico e trabalhador rural.
- **Análise de TRCT** e scanner de documentos, com apoio de IA nas Edge
  Functions.
- **Documentos e relatórios:** geração de documentos e relatório detalhado
  (recurso premium), exportação em PDF.
- **Conta e histórico:** autenticação, dashboard, gestão de casos e petições
  para profissionais, verificação pública de cálculo por link.
- **Marketplace de advogados** e ferramentas para advogados, com pagamento
  via Stripe.
- **Blog** com artigos trabalhistas e páginas explicativas por tipo de
  rescisão.
- **PWA:** instalável, com prompt de instalação e banner de consentimento
  (LGPD).

Os valores são **estimativas** baseadas na CLT e na legislação vigente no
código; não substituem aconselhamento jurídico profissional.

## Para quem é

Trabalhadores CLT que querem estimar as verbas rescisórias e profissionais
do direito que precisam de cálculo rápido e gestão de casos. O plano
gratuito cobre o cálculo essencial; recursos avançados (relatório
detalhado, análises com IA, ferramentas profissionais) são premium, com
planos exibidos na página de preços do app.

## Stack

- **Frontend:** Vite, React 18, TypeScript, Tailwind CSS, shadcn-ui
  (Radix), React Router, TanStack Query, React Hook Form + Zod, Recharts,
  Framer Motion, vite-plugin-pwa
- **Backend:** Supabase (Postgres, Auth, Storage, Edge Functions em Deno)
- **Pagamentos:** Stripe (checkout, assinaturas, Connect para marketplace)
- **IA:** Edge Functions chamando provedor de IA via `LOVABLE_API_KEY`
- **Observabilidade:** Sentry (opcional, via `VITE_SENTRY_DSN`)
- **Testes:** Vitest + Testing Library

## Como rodar localmente

Pré-requisitos: Node.js 20+ e um projeto Supabase próprio.

```sh
bun install
cp .env.example .env
# preencha .env com a URL e a chave publishable do SEU projeto Supabase
bun run dev
```

Scripts reais do projeto:

| Comando | O que faz |
|---|---|
| `bun run dev` | servidor de desenvolvimento Vite |
| `bun run build` | build de produção |
| `bun run build:dev` | build em modo development |
| `bun run preview` | prévia do build |
| `bun run lint` | ESLint |
| `bun run test` | Vitest (execução única) |
| `bun run test:watch` | Vitest em modo watch |

Banco e funções: as migrations estão em `supabase/migrations/` e as Edge
Functions em `supabase/functions/` (cálculo no servidor, checkout Stripe,
chat CLT, análise de TRCT, scanner, relatórios, marketplace). Aplique com a
CLI do Supabase no seu projeto; os segredos das funções
(`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `LOVABLE_API_KEY` etc.)
são configurados como secrets do Supabase, nunca no frontend.

## Variáveis de ambiente

Frontend (`.env`, ver [.env.example](.env.example)):

| Variável | Uso |
|---|---|
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | chave publishable (pública por desenho; proteção é o RLS) |
| `VITE_SUPABASE_PROJECT_ID` | ID do projeto |
| `VITE_SENTRY_DSN` | DSN do Sentry (opcional) |

Edge Functions (secrets do Supabase): `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `LOVABLE_API_KEY`.

Forks e clones devem usar **as próprias** contas e chaves: nenhum dado de
produção acompanha este repositório.

## Contribuir

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Resumo: código visível, licença
proprietária; contribuição só com o termo que autoriza o titular a usar,
relicenciar e vender o código contribuído. Bugs pelo template de issue,
ideias pelas Discussions, segurança pelo [SECURITY.md](SECURITY.md).

## Licença e contato

Copyright © 2026 Clodoaldo Silva. Todos os direitos reservados — uso
comercial, hospedagem pública e redistribuição exigem autorização escrita.
Detalhes em [LICENSE](LICENSE). Licenciamento e propostas comerciais pelo
site https://clodoaldo.vercel.app

Pendências conhecidas deste espelho: banner, mascote e ícones PNG do PWA
ainda são referenciados por URL externa/não transferidos (binários), e a
cobertura de testes automatizados é mínima — boas primeiras contribuições.
