# VAPT Marketplace

Base do marketplace multi-vendedor **VAPT** construída em fases.

## Fase atual

✅ **FASE 1 — Arquitetura e Banco de Dados**
✅ **FASE 2 — Autenticação e RBAC**

Implementado até aqui:
- Estrutura base Next.js 14 + TypeScript + Tailwind;
- Arquitetura modular com separação `domain / services / repositories` preparada para extração em microsserviços;
- Camadas compartilhadas para eventos, logs estruturados e monitoramento;
- Schema Prisma completo com relacionamentos, enums e índices para marketplace;
- Persistência de refresh token com revogação;
- Auth JWT com access token + refresh token em cookies httpOnly;
- RBAC por role (`ADMIN`, `SELLER`, `BUYER`) em middleware e services;
- Seed inicial com admin, seller aprovado, categorias e produtos de exemplo;
- Arquivos de configuração inicial (`.env.example`).

## Estrutura de pastas

```txt
.
├── app/
│   ├── api/
│   │   ├── auth/              # register/login/refresh/logout/me
│   │   ├── admin/health       # rota protegida ADMIN
│   │   ├── seller/health      # rota protegida SELLER|ADMIN
│   │   └── buyer/health       # rota protegida BUYER|SELLER|ADMIN
│   └── ...
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── modules/
│   │   └── auth/
│   │       ├── domain/
│   │       ├── repositories/
│   │       ├── schemas/
│   │       ├── services/
│   │       └── utils/
│   ├── lib/
│   └── shared/
└── middleware.ts
```

## Como rodar

1. Instale dependências:
   ```bash
   npm install
   ```
2. Copie as variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
3. Suba um PostgreSQL local e ajuste `DATABASE_URL`.
4. Rode migração e gere client:
   ```bash
   npx prisma migrate dev
   ```
5. Rode seed:
   ```bash
   npx prisma db seed
   ```
6. Inicie a aplicação:
   ```bash
   npm run dev
   ```

## Endpoints de autenticação (FASE 2)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Rotas protegidas por RBAC

- `GET /api/admin/health` → apenas `ADMIN`
- `GET /api/seller/health` → `SELLER` e `ADMIN`
- `GET /api/buyer/health` → `BUYER`, `SELLER` e `ADMIN`

## Usuários de seed

- **Admin**: `admin@vapt.com`
- **Seller**: `seller@vapt.com`
- Senha hash padrão já inserida para ser substituída em ambientes reais.

## Próximas fases

- FASE 3: core do marketplace (buyer/seller/admin);
- FASE 4: Stripe, webhooks e financeiro.
