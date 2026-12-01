# Changelog

Todas as mudanças relevantes neste projeto serão documentadas aqui.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adota [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

## [0.4.0] - 2026-11-30

### Adicionado
- `Organization.cpf` e `Organization.cnpj` únicos **globalmente** (migration
  `add_unique_org_documents`), com erro amigável em violação de unicidade.

### Alterado
- Formulário de reserva: ao mudar o período, a acomodação (e a tarifa) são
  resetadas para uma nova busca de disponibilidade.
- Combobox de hóspede: busca com debounce (300ms) e indicador de loading.
- Ícone `HomePlus` no card "Unidades" das Configurações.
- Layout do formulário de usuário (inputs compactos e Select de função controlado).

### Corrigido
- `createOrganization` não persistia o `cpf` de pessoa física no cadastro.
- `updateOrganization` gravava `''` (string vazia) em vez de `NULL` no campo de
  documento não utilizado.
- Criação/edição de organização e hóspede: tratamento de violação de unicidade
  (`P2002`) com mensagem amigável (proteção contra corrida).

### Removido
- Arquivos legados/órfãos: `src/types/types.ts`, `src/lib/schemas.ts` e
  `src/middleware copy.ts`.

### Infra
- `prisma/seed.ts` corrigido (usuário `OWNER` vinculado à organização, senha via
  `SEED_ADMIN_PASSWORD`, sem `'use server'` indevido).

## [0.3.1] - 2026-11-30

### Corrigido
- Falso positivo na verificação de disponibilidade ao atualizar reserva: as
  datas de overlap agora são normalizadas em `America/Sao_Paulo` (antes
  dependiam do fuso do servidor), permitindo check-in no mesmo dia do
  check-out de outra reserva.

## [0.3.0] - 2026-11-30

### Adicionado
- Número de reserva sequencial por organização (`Booking.number` + contador
  `Organization.bookingSequence`), exibido em listas, detalhe, voucher e recibo.

### Performance
- Cliente Prisma memoizado por organização (fim do `$extends` por chamada).
- Fim do N+1: status de reserva aplicado em lote (`updateMany` por status).
- Índices em `organizationId` (leading) e FKs; `Payment.paidAt` para relatórios.
- Região das funções Vercel movida para `gru1` (São Paulo), co-localizada com o
  Supabase `sa-east-1`.
- Busca inicial da lista de reservas via SSR (fim do round trip + cold start no mount).
- `connection_limit=1` no pooler Supavisor (transaction mode).
- `getBookings` com `select` enxuto (sem includes desnecessários).

### Segurança
- Removidos endpoints públicos vulneráveis `verify-user` e `verify-credentials`.
- Role check (`ADMIN`/`OWNER`) nas server actions de usuário e no upload de logo.
- Bloqueio de account takeover no linking OAuth; `emailVerified` para usuários Google.
- Vouchers/recibos públicos por capability URL (UUID), sem sessão.
- Rate limiting (Upstash) por IP em login/signup/forgot/reset-password.
- Security headers (nosniff, X-Frame-Options, Referrer-Policy, HSTS).
- **CSP com nonce** por requisição (`strict-dynamic`).
- Refinamento do CSP para o PDF no navegador (`@react-pdf/renderer`):
  `wasm-unsafe-eval`, `connect-src data:`/Supabase, `frame-src blob:`, avatar
  Google e fontes do toolbar de preview.
- Re-sincronização do role no JWT a cada ~5 min.

### Multi-tenancy
- Validação de FKs cross-tenant (`guestId`/`unitId`/`rateId`/`bookingId`/`typeId`).
- `dbWithTenant` endurecido (DMMF, bloqueio de writes aninhados, org forçada).
- Acesso cross-tenant tratado como 404 customizado (antes 500 genérico).
- `bookingId` derivado do registro nas mutações de service/discount/payment.

### Corrigido
- `updatePayment` revalidava `/bookings/:paymentId` (UUID) em vez da reserva.
- `deleteService` não recalculava o status de pagamento.
- Edição de tarifa abria com o tipo de acomodação vazio.

### Infra
- Next 15.5.29, Prisma 6.19.2 fixo.
- Upstash configurado também em Production; rate limit isolado por ambiente.

---

## [0.2.0] - 2025-08-19
### Adicionado
- Suporte a **multi-tenancy** (cada usuário pertence a uma organização).
- Novas relações no Prisma (`organizationId` em usuários e entidades principais).

### Alterado
- Fluxo de autenticação agora inclui `organizationId` na sessão e queries do Prisma.

### Removido
- Estrutura single-tenant antiga.

---

## [0.1.0] - 2025-08-10
### Adicionado
- Autenticação com email+senha e Google OAuth.
- Integração com Supabase (Postgres + Prisma).
- Deploy inicial no Vercel.
