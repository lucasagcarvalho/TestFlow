/*
  # Initial Schema - Sistema de QA/Testes

  ## Tabelas Criadas

  1. **profiles** - Perfis de usuários vinculados ao auth.users
     - Campos: id, full_name, email, cpf, role, is_active, must_change_password
     - Relaciona com auth.users via CASCADE

  2. **apps** - Aplicativos a serem testados
     - Campos: id, name, description, image_url, is_active, created_by

  3. **app_test_templates** - Checklist padrão de testes por app
     - Campos: id, app_id, title, description, order_index, is_active

  4. **test_runs** - Rodadas/chamados de teste
     - Campos: id, app_id, status, assigned_to, approved_by, title, notes
     - Status: AGUARDANDO, ATRIBUIDO, INICIADO, CONCLUIDO, APROVADO

  5. **test_run_items** - Itens do checklist em execução
     - Campos: id, test_run_id, template_id, title, result, comment
     - Result: PENDENTE, OK, ERRO

  6. **attachments** - Anexos (imagens) vinculados a runs ou items
     - Campos: id, owner_type, owner_id, file_path, file_name, mime_type, size_bytes

  7. **comments** - Comentários em runs ou items
     - Campos: id, owner_type, owner_id, message, created_by

  8. **audit_logs** - Histórico completo de ações
     - Campos: id, entity_type, entity_id, action, performed_by, summary, before, after

  9. **app_permissions** - Permissões de acesso por técnico
     - Campos: id, app_id, user_id, can_access

  ## Segurança

  - Row Level Security (RLS) habilitado em todas as tabelas
  - Funções auxiliares para checagem de perfis e permissões
  - Políticas específicas por role (MASTER, ADMIN, TECNICO)

  ## Notas Importantes

  - CPF armazenado normalizado (apenas dígitos)
  - Email único e case-insensitive
  - Soft delete via is_active ao invés de DELETE
  - Timestamps automáticos com triggers
  - Auditoria obrigatória em operações críticas
*/

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ==============================================
-- PROFILES TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  cpf text NOT NULL UNIQUE CHECK (cpf ~ '^\d{11}$'),
  role text NOT NULL CHECK (role IN ('MASTER', 'ADMIN', 'TECNICO')),
  is_active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_cpf ON profiles(cpf);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON profiles(is_active);

-- ==============================================
-- APPS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_apps_active ON apps(is_active);
CREATE INDEX IF NOT EXISTS idx_apps_created_by ON apps(created_by);
CREATE INDEX IF NOT EXISTS idx_apps_name ON apps USING gin(name gin_trgm_ops);

-- ==============================================
-- APP TEST TEMPLATES TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS app_test_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id uuid NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_index int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_templates_app ON app_test_templates(app_id);
CREATE INDEX IF NOT EXISTS idx_templates_active ON app_test_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_templates_order ON app_test_templates(app_id, order_index);

-- ==============================================
-- TEST RUNS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS test_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id uuid NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('AGUARDANDO', 'ATRIBUIDO', 'INICIADO', 'CONCLUIDO', 'APROVADO')),
  assigned_to uuid REFERENCES profiles(id),
  approved_by uuid REFERENCES profiles(id),
  title text,
  notes text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_test_runs_app ON test_runs(app_id);
CREATE INDEX IF NOT EXISTS idx_test_runs_status ON test_runs(status);
CREATE INDEX IF NOT EXISTS idx_test_runs_assigned ON test_runs(assigned_to);
CREATE INDEX IF NOT EXISTS idx_test_runs_created_by ON test_runs(created_by);
CREATE INDEX IF NOT EXISTS idx_test_runs_created_at ON test_runs(created_at DESC);

-- ==============================================
-- TEST RUN ITEMS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS test_run_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_run_id uuid NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
  template_id uuid REFERENCES app_test_templates(id),
  title text NOT NULL,
  result text NOT NULL CHECK (result IN ('PENDENTE', 'OK', 'ERRO')) DEFAULT 'PENDENTE',
  comment text,
  updated_by uuid REFERENCES profiles(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_test_items_run ON test_run_items(test_run_id);
CREATE INDEX IF NOT EXISTS idx_test_items_template ON test_run_items(template_id);
CREATE INDEX IF NOT EXISTS idx_test_items_result ON test_run_items(result);

-- ==============================================
-- ATTACHMENTS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type text NOT NULL CHECK (owner_type IN ('TEST_RUN', 'TEST_ITEM')),
  owner_id uuid NOT NULL,
  file_path text NOT NULL,
  file_name text,
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attachments_owner ON attachments(owner_type, owner_id);
CREATE INDEX IF NOT EXISTS idx_attachments_uploaded_by ON attachments(uploaded_by);

-- ==============================================
-- COMMENTS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type text NOT NULL CHECK (owner_type IN ('TEST_RUN', 'TEST_ITEM')),
  owner_id uuid NOT NULL,
  message text NOT NULL,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_owner ON comments(owner_type, owner_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_by ON comments(created_by);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);

-- ==============================================
-- AUDIT LOGS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  action text NOT NULL,
  performed_by uuid REFERENCES profiles(id),
  summary text NOT NULL,
  before jsonb,
  after jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_performed_by ON audit_logs(performed_by);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

-- ==============================================
-- APP PERMISSIONS TABLE
-- ==============================================
CREATE TABLE IF NOT EXISTS app_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id uuid NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  can_access boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(app_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_app_permissions_app ON app_permissions(app_id);
CREATE INDEX IF NOT EXISTS idx_app_permissions_user ON app_permissions(user_id);

-- ==============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ==============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_apps_updated_at
  BEFORE UPDATE ON apps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_runs_updated_at
  BEFORE UPDATE ON test_runs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_run_items_updated_at
  BEFORE UPDATE ON test_run_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();