# Sistema QA - Instruções de Acesso

## ✅ Sistema Configurado e Funcionando!

O sistema está completamente funcional e conectado ao Supabase.

### 🔐 Credenciais de Acesso

**Usuário Master criado:**
- **Email**: lukas.ag.carvalho@gmail.com
- **CPF**: 47215527859 (pode usar com ou sem formatação)
- **Senha**: Master@2024

**IMPORTANTE**: No primeiro acesso, o sistema solicitará a troca da senha.

### 🚀 Como Acessar

1. **Iniciar o servidor** (se não estiver rodando):
```bash
npm run dev
```

2. **Acessar o sistema**:
   - URL: http://localhost:3000
   - Será redirecionado para a página de login

3. **Fazer login**:
   - Digite o **email** ou **CPF**
   - Digite a senha: `Master@2024`
   - Clique em "Entrar"

4. **Primeiro acesso**:
   - Sistema pedirá para trocar a senha
   - Digite a senha atual: `Master@2024`
   - Crie uma nova senha (mínimo 8 caracteres)
   - Confirme a nova senha

5. **Pronto!** Você será redirecionado para o dashboard

### 📱 Páginas Disponíveis

- `/` → Redireciona para dashboard
- `/login` → Página de login
- `/dashboard` → Dashboard com métricas
- `/apps` → Lista de aplicativos
- `/test-runs` → Rodadas de teste
- `/admin/users` → Gerenciar usuários (ADMIN/MASTER)
- `/admin/audit` → Logs de auditoria (ADMIN/MASTER)

### 🔧 Configuração do Bucket de Storage (Opcional)

Para habilitar upload de imagens, crie o bucket no Supabase:

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **Storage** → **New bucket**
3. Nome: `qa_attachments`
4. Tipo: **Private**
5. Clique em **Create bucket**

### 📊 Estrutura do Banco

O banco já está criado com as seguintes tabelas:
- ✅ profiles (usuários)
- ✅ apps (aplicativos)
- ✅ app_test_templates (checklists)
- ✅ test_runs (rodadas de teste)
- ✅ test_run_items (itens do checklist)
- ✅ attachments (anexos)
- ✅ comments (comentários)
- ✅ audit_logs (auditoria)
- ✅ app_permissions (permissões)

### 🎯 Próximos Passos

1. Fazer login com as credenciais fornecidas
2. Trocar a senha no primeiro acesso
3. Começar a usar o sistema:
   - Criar aplicativos
   - Criar checklists de teste
   - Criar rodadas de teste
   - Gerenciar usuários

### ❓ Problemas Comuns

**Problema**: Página mostra 404
**Solução**: Verifique se o servidor está rodando com `npm run dev`

**Problema**: Erro de autenticação
**Solução**: Verifique se usou a senha correta: `Master@2024`

**Problema**: Erro ao trocar senha
**Solução**: Certifique-se de que a nova senha tem no mínimo 8 caracteres

### 📞 Suporte

Em caso de dúvidas ou problemas, consulte:
- README.md → Documentação completa
- SUPABASE_SCHEMA.md → Estrutura do banco
