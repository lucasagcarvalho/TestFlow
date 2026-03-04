# 🚀 DEPLOY: Passo a Passo Completo

## ✅ Status Atual
- ✅ Git inicializado
- ✅ Commit feito (96 arquivos)
- ✅ Branch renomeada para 'main'
- ✅ Pronto para push

---

## 📋 PRÓXIMOS PASSOS

### 1️⃣ Criar Repositório no GitHub

1. **Acesse**: https://github.com/new

2. **Configure o repositório**:
   - Nome: `sistema-qa` (ou outro nome de sua preferência)
   - Descrição: `Sistema de Gestão de Qualidade com Supabase`
   - Visibilidade: **Private** (recomendado) ou Public
   - ⚠️ **NÃO marque** "Add a README file"
   - ⚠️ **NÃO marque** "Add .gitignore"
   - ⚠️ **NÃO marque** "Choose a license"

3. Clique em **Create repository**

---

### 2️⃣ Conectar com o GitHub

Após criar o repositório, o GitHub mostrará uma página com comandos.

**Execute este comando no terminal** (substitua `SEU-USUARIO` pelo seu usuário do GitHub):

```bash
git remote add origin https://github.com/SEU-USUARIO/sistema-qa.git
git push -u origin main
```

**Exemplo**: Se seu usuário é `lukascarvalho`, o comando seria:
```bash
git remote add origin https://github.com/lukascarvalho/sistema-qa.git
git push -u origin main
```

⚠️ **Importante**: O GitHub pode pedir suas credenciais. Use um **Personal Access Token** se necessário.

#### Como criar Personal Access Token (se necessário):
1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token" → "Generate new token (classic)"
3. Marque a opção **repo**
4. Clique em "Generate token"
5. **Copie o token** (você não verá ele novamente!)
6. Use o token como senha quando o Git pedir

---

### 3️⃣ Configurar Deploy na Netlify

1. **Acesse**: https://app.netlify.com

2. Faça login (se não tiver conta, crie uma - é grátis)

3. Clique em **Add new site** → **Import an existing project**

4. Escolha **Deploy with GitHub**

5. **Autorize a Netlify** a acessar seus repositórios do GitHub

6. **Selecione o repositório** `sistema-qa`

7. **Configure o Build**:
   - Build command: `npx next build`
   - Publish directory: `.next`
   - ✅ Essas configurações já devem aparecer automaticamente!

8. **Adicione as Variáveis de Ambiente**:
   - Clique em **Show advanced**
   - Clique em **New variable** e adicione:

   **Variável 1:**
   - Key: `NEXT_PUBLIC_SUPABASE_URL`
   - Value: `https://ueketjcjneyeshmgmney.supabase.co`

   **Variável 2:**
   - Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Value: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVla2V0amNqbmV5ZXNobWdtbmV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MjY0MDUsImV4cCI6MjA4ODIwMjQwNX0.PobAdi666CoLGeLXqRXEPhQviM26UVvtjlpSJTicnXs`

9. Clique em **Deploy site**

10. **Aguarde o deploy** (leva 2-5 minutos)

---

### 4️⃣ Acessar o Sistema Online

Após o deploy finalizar:

1. A Netlify mostrará uma URL tipo: `https://random-name-123.netlify.app`
2. Você pode personalizar o nome em **Site settings** → **Site details** → **Change site name**
3. Acesse a URL e faça login:
   - **Email**: lukas.ag.carvalho@gmail.com
   - **CPF**: 47215527859
   - **Senha**: Master@2024

---

## 🔄 Atualizações Futuras

Sempre que você quiser atualizar o sistema:

```bash
git add .
git commit -m "Descrição do que você mudou"
git push
```

A Netlify fará o deploy automaticamente!

---

## 🎯 Benefícios do Deploy via GitHub + Netlify

✅ **Deploy automático**: Qualquer push no GitHub atualiza o site
✅ **Histórico completo**: Todo commit fica registrado
✅ **Rollback fácil**: Pode voltar para versões anteriores
✅ **HTTPS grátis**: Certificado SSL automático
✅ **CDN global**: Site rápido no mundo todo
✅ **URL permanente**: Seu site fica online 24/7

---

## ❓ Problemas Comuns

### Erro ao fazer push
```
Error: Permission denied
```
**Solução**: Use Personal Access Token como senha

### Build falhou na Netlify
**Solução**: Verifique se adicionou as 2 variáveis de ambiente corretamente

### Site mostra erro 500
**Solução**: Verifique se as variáveis de ambiente foram salvas e republique o site

### Não consigo fazer login
**Solução**: Aguarde 2-3 minutos após o deploy inicial para o sistema estabilizar

---

## 📞 Suporte

Se tiver dúvidas em algum passo, me avise qual passo você está e qual mensagem de erro apareceu!

---

## 🎉 Resultado Final

Após completar estes passos, você terá:

- ✅ Sistema online 24/7
- ✅ URL pública permanente
- ✅ HTTPS (seguro)
- ✅ Conectado ao Supabase
- ✅ Deploy automático a cada atualização
- ✅ Backup completo no GitHub

**Boa sorte! 🚀**
