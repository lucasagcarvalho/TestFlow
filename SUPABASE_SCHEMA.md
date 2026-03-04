# Schema do Banco de Dados - Sistema QA

Este documento descreve a estrutura do banco de dados Supabase para o Sistema de Controle de Testes/QA.

## Tabelas

### 1. profiles
Armazena os perfis dos usuários, vinculados à tabela `auth.users` do Supabase Auth.

**Campos:**
- id, full_name, email, cpf (normalizado)
- role (MASTER, ADMIN, TECNICO)
- is_active, must_change_password
- created_at, updated_at

### 2. apps
Cadastro de aplicativos a serem testados.

### 3. app_test_templates
Checklist padrão de testes por aplicativo (ordenado por order_index).

### 4. test_runs
Rodadas/chamados de teste com status (AGUARDANDO, ATRIBUIDO, INICIADO, CONCLUIDO, APROVADO).

### 5. test_run_items
Itens do checklist com result (PENDENTE, OK, ERRO) e comentários.

### 6. attachments
Anexos (imagens) vinculados a TEST_RUN ou TEST_ITEM.

### 7. comments
Comentários em runs ou items.

### 8. audit_logs
Registro completo de auditoria (quem, o que, quando, antes/depois).

### 9. app_permissions
Permissões de acesso por técnico a apps específicos.

## Row Level Security (RLS)

Todas as tabelas protegidas com RLS. Principais regras:

- **MASTER**: Acesso total
- **ADMIN**: Gerencia apps, usuários (exceto MASTER) e aprovações
- **TECNICO**: Acessa apenas apps liberados, não pode aprovar

## Funções SQL

- is_master, is_admin, is_tecnico, is_admin_or_master
- has_app_access, can_modify_test_run, get_user_role

## Storage

Bucket `qa_attachments` (privado) com signed URLs.
Tipos: PNG, JPG, WEBP (máx 10MB).

## Seed Inicial

```bash
npx tsx scripts/seed-master.ts
```

Credenciais Master:
- Email: lukas.ag.carvalho@gmail.com
- CPF: 47215527859
- Senha temporária exibida no console
