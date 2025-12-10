# Deploy no Vercel

Este guia mostra como fazer deploy da aplicação no Vercel com Supabase.

## Pré-requisitos

- Conta no [Vercel](https://vercel.com) (conectar com GitHub)
- Projeto Supabase com banco criado (ver `SUPABASE_SETUP_SIMPLE.md`)
- Connection string do Supabase (`DATABASE_URL`)

## 🚀 Passo 1: Preparar Git

Certifique-se de que seu código está no GitHub:

```bash
git add .
git commit -m "Pronto para Vercel"
git push origin main
```

## 🚀 Passo 2: Conectar Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Clique em "Add New" → "Project"
3. Selecione seu repositório GitHub
4. Clique em "Import"

## 🚀 Passo 3: Configurar Variáveis de Ambiente

Na tela "Configure Project" do Vercel:

1. Encontre a seção "Environment Variables"
2. Adicione:
   - **Name**: `DATABASE_URL`
   - **Value**: Cole a connection string do Supabase (ex: `postgresql://[user]:[pass]@[host]:5432/[db]?sslmode=require`)
3. Clique em "Add"

## 🚀 Passo 4: Deploy

1. Clique em "Deploy"
2. Aguarde (2-5 minutos)
3. Quando terminar, você terá um URL como `https://seu-projeto.vercel.app`

## ✅ Verificar Deploy

Após o deploy:

1. Abra `https://seu-projeto.vercel.app` no navegador
2. A aplicação deve carregar
3. Clique em "Noticias e Eventos" e verifique se os dados aparecem

Se tudo está branco ou com erro, verifique os logs:
- No dashboard Vercel → Project → Deployments → Click na última versão → Logs

## 📝 Variáveis de Ambiente

- `DATABASE_URL` - Obrigatória (Supabase)
- `NODE_ENV` - Será automaticamente "production" no Vercel

## 🔄 Atualizações Futuras

Após fazer mudanças no código:

```bash
git add .
git commit -m "Nova feature"
git push origin main
```

O Vercel fará deploy automaticamente! 🎉

## 🆘 Troubleshooting

**Erro "DATABASE_URL not defined":**
- Verifique se a variável está configurada no Vercel
- Redeploy após adicionar a variável

**Erro 404 nas APIs:**
- Verifique o arquivo `vercel.json`
- Certifique-se que o banco está criado no Supabase

**Banco não conecta:**
- Teste a connection string localmente: `DATABASE_URL=[string] npm run dev`
- Verifique se a migration SQL foi executada no Supabase
