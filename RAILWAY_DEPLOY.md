# Deploy no Railway

Railway é a forma **mais simples** para hospedar esta aplicação full-stack com Node.js + Express.

## 🚀 Deploy em 3 Passos

### Passo 1: Preparar Git

```bash
git add .
git commit -m "Pronto para Railway"
git push origin main
```

### Passo 2: Conectar Railway

1. Acesse [railway.app](https://railway.app)
2. Clique em "New Project"
3. Selecione "Deploy from GitHub"
4. Escolha seu repositório
5. Aguarde a build (2-3 minutos)

### Passo 3: Adicionar `DATABASE_URL`

Na tela do Railway:

1. Vá para **Variables**
2. Clique em **New Variable**
3. **Name**: `DATABASE_URL`
4. **Value**: Cole a connection string do Supabase
   ```
   postgresql://[user]:[password]@[host]:5432/[database]?sslmode=require
   ```
5. Clique **Save**
6. Railway **redeploya automaticamente**

## ✅ Pronto!

Após 2-5 minutos, você verá:

- ✅ Build: "Success"
- ✅ Deploy: "Success"
- ✅ URL pública (algo como `https://seu-projeto.up.railway.app`)

Abra a URL no navegador e teste! 🎉

## 📋 Como Funciona

- **GitHub → Railway**: Railway monitora seu repositório
- Qualquer `git push` dispara um novo deploy
- A build acontece automaticamente

## 🔄 Atualizações Futuras

Basta fazer push:

```bash
git push origin main
```

Railway faz tudo automaticamente! ✨

## 📝 Variáveis de Ambiente

- `DATABASE_URL` - Obrigatória (Supabase)
- `NODE_ENV` - Será automaticamente "production"
- `PORT` - Railway define automaticamente (geralmente 8080)

## 🆘 Troubleshooting

**Build falhou:**

- Verifique os logs em Railway Dashboard → Logs
- Certifique-se que `pnpm-lock.yaml` está atualizado

**API não funciona (405, 404):**

- Verifique que `DATABASE_URL` está configurada
- Redeploy manualmente se necessário

**"Cannot find module":**

- Execute localmente: `npm run build`
- Faça commit de tudo
- Push para GitHub

## 🎯 Checklist

- [ ] Código no GitHub
- [ ] Supabase criado com migration SQL executada
- [ ] Railway conectado ao repositório
- [ ] `DATABASE_URL` configurada
- [ ] Deploy bem-sucedido
- [ ] App funcionando em `railway.app`

---

**Pronto?** Vá para [railway.app](https://railway.app) e comece! 🚀
