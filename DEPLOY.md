# 🚀 Como Fazer Deploy do Sistema QA

## Passo a Passo para Deploy na Netlify

### 1️⃣ Preparar o Código

O projeto já está configurado e pronto para deploy. A conexão com o Supabase está funcionando perfeitamente.

### 2️⃣ Criar Conta na Netlify (se não tiver)

1. Acesse: https://app.netlify.com/signup
2. Faça login com GitHub, GitLab ou email

### 3️⃣ Fazer Deploy

Você tem **2 opções** para fazer deploy:

---

## ✨ OPÇÃO 1: Deploy Direto (Arraste e Solte) - MAIS FÁCIL

1. **Prepare os arquivos**:
   ```bash
   npm run build
   ```

2. **Acesse a Netlify**: https://app.netlify.com/drop

3. **Arraste a pasta `.next`** para a área de drop na Netlify

4. **Configure as variáveis de ambiente**:
   - Clique em **Site settings** → **Environment variables**
   - Adicione estas variáveis:
     - `NEXT_PUBLIC_SUPABASE_URL` = `https://ueketjcjneyeshmgmney.supabase.co`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVla2V0amNqbmV5ZXNobWdtbmV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MjY0MDUsImV4cCI6MjA4ODIwMjQwNX0.PobAdi666CoLGeLXqRXEPhQviM26UVvtjlpSJTicnXs`

5. **Republique o site** após adicionar as variáveis

---

## 🎯 OPÇÃO 2: Deploy via GitHub (Recomendado)

### Passo 1: Criar Repositório no GitHub

1. Acesse: https://github.com/new
2. Nome do repositório: `sistema-qa` (ou outro nome de sua escolha)
3. Deixe como **Private** ou **Public**
4. **NÃO** marque "Initialize with README"
5. Clique em **Create repository**

### Passo 2: Fazer Push do Código

No terminal, execute os seguintes comandos:

```bash
# Inicializar git
git init

# Adicionar todos os arquivos
git add .

# Fazer commit
git commit -m "Initial commit - Sistema QA"

# Adicionar repositório remoto (substitua SEU-USUARIO pelo seu usuário do GitHub)
git remote add origin https://github.com/SEU-USUARIO/sistema-qa.git

# Fazer push
git branch -M main
git push -u origin main
```

### Passo 3: Conectar com Netlify

1. **Acesse**: https://app.netlify.com
2. Clique em **Add new site** → **Import an existing project**
3. Escolha **GitHub**
4. Autorize a Netlify a acessar seus repositórios
5. Selecione o repositório `sistema-qa`
6. **Configure o build**:
   - Build command: `npx next build`
   - Publish directory: `.next`
7. **Adicione as variáveis de ambiente**:
   - Clique em **Show advanced** → **New variable**
   - Adicione:
     - `NEXT_PUBLIC_SUPABASE_URL` = `https://ueketjcjneyeshmgmney.supabase.co`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVla2V0amNqbmV5ZXNobWdtbmV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MjY0MDUsImV4cCI6MjA4ODIwMjQwNX0.PobAdi666CoLGeLXqRXEPhQviM26UVvtjlpSJTicnXs`

8. Clique em **Deploy site**

### Passo 4: Aguardar Deploy

- O deploy leva cerca de 2-5 minutos
- Você receberá uma URL como: `https://seu-site.netlify.app`

---

## 🎉 Pronto!

Após o deploy, você terá:

- ✅ Sistema online e acessível de qualquer lugar
- ✅ URL permanente (ex: `https://sistema-qa.netlify.app`)
- ✅ HTTPS automático
- ✅ Conectado ao Supabase
- ✅ Banco de dados funcionando

### 🔐 Acesso ao Sistema Online

Use as mesmas credenciais:
- **Email**: lukas.ag.carvalho@gmail.com
- **CPF**: 47215527859
- **Senha**: Master@2024

---

## 🔧 Atualizações Futuras

Se você usou a **OPÇÃO 2 (GitHub)**:

Para atualizar o sistema, basta fazer:
```bash
git add .
git commit -m "Descrição das mudanças"
git push
```

A Netlify fará o deploy automaticamente!

---

## ❓ Problemas Comuns

**Problema**: Site mostra erro 500
**Solução**: Verifique se as variáveis de ambiente foram configuradas corretamente na Netlify

**Problema**: Erro de conexão com o banco
**Solução**: Certifique-se de que adicionou as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Problema**: Build falhou
**Solução**: Verifique os logs na Netlify e corrija os erros apontados

---

## 📞 Alternativas à Netlify

Se preferir, você também pode fazer deploy em:
- **Vercel**: https://vercel.com (otimizado para Next.js)
- **Railway**: https://railway.app
- **Render**: https://render.com

O processo é similar: conecte o GitHub e configure as variáveis de ambiente.
