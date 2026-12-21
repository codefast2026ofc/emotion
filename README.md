# E-MOTION — E-commerce de Bicicletas Elétricas

Operação digital de **Leonel Comercio de Bicicletas Eletricas e Acessorios LTDA**.

## Arquitetura

- **Frontend / Backend**: Next.js (App Router), React, TypeScript (`strict: true`), Tailwind CSS v4.
- **Validação**: Zod (frontend + backend), validação algorítmica de CPF, cálculo de preços e totais exclusivamente no servidor.
- **Persistência**: Repositório desacoplado em `src/lib/store-db.ts` (escrita atômica em `data/store.json`). Schema PostgreSQL de referência em `prisma/schema.prisma`.
- **Autenticação Admin**: Sessão `HttpOnly` assinada via HMAC-SHA256 (`SESSION_SECRET`) com senha verificada via `bcryptjs` (`ADMIN_PASSWORD_HASH`).
- **Segurança**: Headers HTTP (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), idempotência na criação de pedidos e auditoria (`auditLogs`).

## Como anexar a Logo Oficial SVG

Coloque o arquivo SVG oficial em `public/brand/`:

- `public/brand/logo-light.svg` (versão clara para cabeçalho e rodapé escuros)
- `public/brand/logo-dark.svg` (versão escura para fundos claros)
- ou `public/brand/logo.svg` (arquivo único)

O componente `src/components/BrandLogo.tsx` detecta e renderiza o arquivo original automaticamente, sem distorções ou alteração de cores.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha conforme as credenciais forem sendo disponibilizadas:

- `SESSION_SECRET` (mínimo 32 caracteres)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH` (gere com `node -e "console.log(require('bcryptjs').hashSync('SUA_SENHA', 12))"`)
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- `PAYMENT_PROVIDER`, `PAYMENT_API_KEY`, `PAYMENT_PUBLIC_KEY`, `PAYMENT_WEBHOOK_SECRET`
- `LOGGI_CLIENT_ID`, `LOGGI_CLIENT_SECRET`, `LOGGI_API_URL`
- `CORREIOS_SEDEX_TOKEN`, `CORREIOS_SEDEX_USER`, `ORIGIN_CEP`
- `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GTM_ID`

## Comandos

```bash
npm run dev
npm run typecheck
npm run build
npm run start
```
