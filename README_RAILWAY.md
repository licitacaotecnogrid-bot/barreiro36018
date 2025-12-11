# Barreiro 360 - Pronto para Railway

Aplicação full-stack sem Prisma, otimizada para deploy no **Railway** com **Supabase**.

## ⚡ Quick Start

### Desenvolvimento Local

```bash
# Instalar dependências
pnpm install

# Rodar em desenvolvimento (SQLite local)
pnpm dev

# Abrir http://localhost:8080
```

### Deploy Railway + Supabase

**Passo 1:** Configurar Supabase

- [SUPABASE_SETUP_SIMPLE.md](./SUPABASE_SETUP_SIMPLE.md)

**Passo 2:** Deploy no Railway

- [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md)

## 🏗️ Arquitetura

```
📁 Projeto
├─ 📁 client/          → React SPA (Vite)
│  ├─ 📁 pages/        → Rotas (Index, Dashboard, etc)
│  ├─ 📁 components/   → Componentes React
│  └─ 📁 hooks/        → Custom hooks
│
├─ 📁 server/          → Express API
│  ├─ index.ts         → Configuração e rotas
│  ├─ routes/          → Handlers de API
│  ├─ database.ts      → Queries SQLite/Supabase
│  └─ node-build.ts    → Entry point produção
│
├─ 📁 database/        → SQL migrations
│  ├─ init.sql         → Schema SQLite
│  └─ supabase-migration.sql → Schema PostgreSQL
│
└─ 📄 railway.json     → Configuração Railway
```

## 📊 Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS + Radix UI
- **Backend**: Express.js com TypeScript
- **Database**: SQLite (dev) / Supabase PostgreSQL (prod)
- **Deploy**: Railway (full-stack)

## 🗄️ Banco de Dados

### Desenvolvimento

- Usa **SQLite** (arquivo local `database/dev.db`)
- Sem setup, funciona offline

### Produção (Railway)

- Usa **Supabase** (PostgreSQL)
- Defina `DATABASE_URL` no Railway

## 📝 Variáveis de Ambiente

```bash
# .env.local (desenvolvimento - opcional)
DATABASE_URL=localhost (para teste, SQLite é default)
```

```
# Railway Dashboard (produção)
DATABASE_URL=postgresql://[user]:[pass]@[host]:5432/[db]?sslmode=require
```

## 🚀 Build e Deploy

```bash
# Build local
pnpm build          # Frontend
pnpm build:server   # Backend

# Deploy (automático no Railway via GitHub)
git push origin main
```

## 📚 Documentação

- [AGENTS.md](./AGENTS.md) - Arquitetura e desenvolvimento
- [SUPABASE_SETUP_SIMPLE.md](./SUPABASE_SETUP_SIMPLE.md) - Setup do banco
- [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md) - Deploy (3 passos)

## 🛠️ Comandos Úteis

```bash
pnpm dev              # Rodar localmente
pnpm build            # Build frontend
pnpm build:server     # Build backend
pnpm start            # Rodar servidor de produção
pnpm test             # Testes
pnpm typecheck        # Validar TypeScript
pnpm db:seed          # Seed banco com dados
```

## 🚀 Status

✅ Sem Prisma  
✅ Pronto para Railway  
✅ Supabase configurado  
✅ SQLite para desenvolvimento  
✅ Deploy automático via GitHub

---

**Próximo passo?** Siga [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md) para fazer deploy em 3 passos! 🎉
