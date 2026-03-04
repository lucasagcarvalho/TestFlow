/*
  # Funções Auxiliares e Row Level Security (RLS)

  ## Funções Criadas

  1. **is_master(uid uuid)** - Verifica se usuário é MASTER
  2. **is_admin(uid uuid)** - Verifica se usuário é ADMIN
  3. **is_tecnico(uid uuid)** - Verifica se usuário é TECNICO
  4. **is_admin_or_master(uid uuid)** - Verifica se é ADMIN ou MASTER
  5. **has_app_access(uid uuid, app_id uuid)** - Verifica acesso do técnico ao app
  6. **can_modify_test_run(uid uuid, run_id uuid)** - Verifica permissão para modificar run
  7. **get_user_role(uid uuid)** - Retorna a role do usuário

  ## Políticas RLS

  Configuradas para garantir:
  - MASTER: acesso total
  - ADMIN: acesso administrativo (exceto ver/editar MASTER)
  - TECNICO: acesso apenas aos apps e runs permitidos

  ## Segurança

  - Todas as tabelas com RLS habilitado
  - Validação dupla: cliente + servidor
  - Logs de auditoria para operações sensíveis
*/

-- ==============================================
-- HELPER FUNCTIONS
-- ==============================================

-- Check if user is MASTER
CREATE OR REPLACE FUNCTION is_master(uid uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = uid AND role = 'MASTER' AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if user is ADMIN
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = uid AND role = 'ADMIN' AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if user is TECNICO
CREATE OR REPLACE FUNCTION is_tecnico(uid uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = uid AND role = 'TECNICO' AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if user is ADMIN or MASTER
CREATE OR REPLACE FUNCTION is_admin_or_master(uid uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = uid AND role IN ('ADMIN', 'MASTER') AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Get user role
CREATE OR REPLACE FUNCTION get_user_role(uid uuid)
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = uid AND is_active = true;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if TECNICO has access to app (via assignment or permission)
CREATE OR REPLACE FUNCTION has_app_access(uid uuid, app_id uuid)
RETURNS boolean AS $$
BEGIN
  -- MASTER and ADMIN have access to all apps
  IF is_admin_or_master(uid) THEN
    RETURN true;
  END IF;

  -- TECNICO: check if assigned to any test_run or has explicit permission
  RETURN EXISTS (
    SELECT 1 FROM test_runs
    WHERE test_runs.app_id = has_app_access.app_id
      AND test_runs.assigned_to = uid
  ) OR EXISTS (
    SELECT 1 FROM app_permissions
    WHERE app_permissions.app_id = has_app_access.app_id
      AND app_permissions.user_id = uid
      AND app_permissions.can_access = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Check if user can modify a test run
CREATE OR REPLACE FUNCTION can_modify_test_run(uid uuid, run_id uuid)
RETURNS boolean AS $$
BEGIN
  -- MASTER and ADMIN can modify any test run
  IF is_admin_or_master(uid) THEN
    RETURN true;
  END IF;

  -- TECNICO can modify if assigned to them
  RETURN EXISTS (
    SELECT 1 FROM test_runs
    WHERE id = run_id AND assigned_to = uid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ==============================================
-- ENABLE RLS ON ALL TABLES
-- ==============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_test_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_run_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_permissions ENABLE ROW LEVEL SECURITY;

-- ==============================================
-- PROFILES POLICIES
-- ==============================================

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- ADMIN can read all profiles except MASTER
CREATE POLICY "Admins can read non-master profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    is_admin(auth.uid()) AND role != 'MASTER'
  );

-- MASTER can read all profiles
CREATE POLICY "Masters can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_master(auth.uid()));

-- ADMIN can insert new users (except MASTER)
CREATE POLICY "Admins can create non-master users"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    is_admin_or_master(auth.uid()) AND role != 'MASTER'
  );

-- MASTER can insert any user
CREATE POLICY "Masters can create any user"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (is_master(auth.uid()));

-- ADMIN can update non-master profiles
CREATE POLICY "Admins can update non-master profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    is_admin(auth.uid()) AND role != 'MASTER'
  )
  WITH CHECK (
    is_admin(auth.uid()) AND role != 'MASTER'
  );

-- MASTER can update any profile
CREATE POLICY "Masters can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (is_master(auth.uid()))
  WITH CHECK (is_master(auth.uid()));

-- Users can update their own password-related fields
CREATE POLICY "Users can update own password fields"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ==============================================
-- APPS POLICIES
-- ==============================================

-- ADMIN/MASTER can read all apps
CREATE POLICY "Admins and masters can read all apps"
  ON apps FOR SELECT
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- TECNICO can read apps they have access to
CREATE POLICY "Tecnicos can read accessible apps"
  ON apps FOR SELECT
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND has_app_access(auth.uid(), id)
  );

-- ADMIN/MASTER can insert apps
CREATE POLICY "Admins and masters can create apps"
  ON apps FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can update apps
CREATE POLICY "Admins and masters can update apps"
  ON apps FOR UPDATE
  TO authenticated
  USING (is_admin_or_master(auth.uid()))
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can delete apps
CREATE POLICY "Admins and masters can delete apps"
  ON apps FOR DELETE
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- ==============================================
-- APP TEST TEMPLATES POLICIES
-- ==============================================

-- Everyone can read templates of apps they can access
CREATE POLICY "Users can read templates of accessible apps"
  ON app_test_templates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM apps
      WHERE apps.id = app_test_templates.app_id
        AND (is_admin_or_master(auth.uid()) OR has_app_access(auth.uid(), apps.id))
    )
  );

-- ADMIN/MASTER can insert templates
CREATE POLICY "Admins and masters can create templates"
  ON app_test_templates FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can update templates
CREATE POLICY "Admins and masters can update templates"
  ON app_test_templates FOR UPDATE
  TO authenticated
  USING (is_admin_or_master(auth.uid()))
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can delete templates
CREATE POLICY "Admins and masters can delete templates"
  ON app_test_templates FOR DELETE
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- ==============================================
-- TEST RUNS POLICIES
-- ==============================================

-- ADMIN/MASTER can read all test runs
CREATE POLICY "Admins and masters can read all test runs"
  ON test_runs FOR SELECT
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- TECNICO can read test runs assigned to them or for apps they have access to
CREATE POLICY "Tecnicos can read assigned test runs"
  ON test_runs FOR SELECT
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND (
      assigned_to = auth.uid() OR
      has_app_access(auth.uid(), app_id)
    )
  );

-- ADMIN/MASTER can insert test runs
CREATE POLICY "Admins and masters can create test runs"
  ON test_runs FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can update any test run
CREATE POLICY "Admins and masters can update test runs"
  ON test_runs FOR UPDATE
  TO authenticated
  USING (is_admin_or_master(auth.uid()))
  WITH CHECK (is_admin_or_master(auth.uid()));

-- TECNICO can update status (except APROVADO) on assigned runs
CREATE POLICY "Tecnicos can update assigned test runs"
  ON test_runs FOR UPDATE
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND
    assigned_to = auth.uid() AND
    status != 'APROVADO'
  )
  WITH CHECK (
    is_tecnico(auth.uid()) AND
    assigned_to = auth.uid() AND
    status IN ('AGUARDANDO', 'ATRIBUIDO', 'INICIADO', 'CONCLUIDO')
  );

-- ==============================================
-- TEST RUN ITEMS POLICIES
-- ==============================================

-- Users can read items of test runs they have access to
CREATE POLICY "Users can read accessible test run items"
  ON test_run_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM test_runs
      WHERE test_runs.id = test_run_items.test_run_id
        AND (
          is_admin_or_master(auth.uid()) OR
          assigned_to = auth.uid() OR
          has_app_access(auth.uid(), test_runs.app_id)
        )
    )
  );

-- ADMIN/MASTER can insert items
CREATE POLICY "Admins and masters can create test run items"
  ON test_run_items FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can update any items
CREATE POLICY "Admins and masters can update test run items"
  ON test_run_items FOR UPDATE
  TO authenticated
  USING (is_admin_or_master(auth.uid()))
  WITH CHECK (is_admin_or_master(auth.uid()));

-- TECNICO can update items of assigned test runs
CREATE POLICY "Tecnicos can update items of assigned test runs"
  ON test_run_items FOR UPDATE
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND
    can_modify_test_run(auth.uid(), test_run_id)
  )
  WITH CHECK (
    is_tecnico(auth.uid()) AND
    can_modify_test_run(auth.uid(), test_run_id)
  );

-- ==============================================
-- ATTACHMENTS POLICIES
-- ==============================================

-- Users can read attachments of items/runs they have access to
CREATE POLICY "Users can read accessible attachments"
  ON attachments FOR SELECT
  TO authenticated
  USING (
    (owner_type = 'TEST_RUN' AND EXISTS (
      SELECT 1 FROM test_runs
      WHERE test_runs.id = attachments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          assigned_to = auth.uid() OR
          has_app_access(auth.uid(), test_runs.app_id)
        )
    )) OR
    (owner_type = 'TEST_ITEM' AND EXISTS (
      SELECT 1 FROM test_run_items
      JOIN test_runs ON test_runs.id = test_run_items.test_run_id
      WHERE test_run_items.id = attachments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          test_runs.assigned_to = auth.uid() OR
          has_app_access(auth.uid(), test_runs.app_id)
        )
    ))
  );

-- Users can insert attachments if they can access the owner
CREATE POLICY "Users can create attachments for accessible items"
  ON attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    (owner_type = 'TEST_RUN' AND EXISTS (
      SELECT 1 FROM test_runs
      WHERE test_runs.id = attachments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          assigned_to = auth.uid()
        )
    )) OR
    (owner_type = 'TEST_ITEM' AND EXISTS (
      SELECT 1 FROM test_run_items
      JOIN test_runs ON test_runs.id = test_run_items.test_run_id
      WHERE test_run_items.id = attachments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          test_runs.assigned_to = auth.uid()
        )
    ))
  );

-- Users can delete their own attachments or ADMIN/MASTER can delete any
CREATE POLICY "Users can delete own attachments"
  ON attachments FOR DELETE
  TO authenticated
  USING (
    uploaded_by = auth.uid() OR is_admin_or_master(auth.uid())
  );

-- ==============================================
-- COMMENTS POLICIES
-- ==============================================

-- Users can read comments of items/runs they have access to
CREATE POLICY "Users can read accessible comments"
  ON comments FOR SELECT
  TO authenticated
  USING (
    (owner_type = 'TEST_RUN' AND EXISTS (
      SELECT 1 FROM test_runs
      WHERE test_runs.id = comments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          assigned_to = auth.uid() OR
          has_app_access(auth.uid(), test_runs.app_id)
        )
    )) OR
    (owner_type = 'TEST_ITEM' AND EXISTS (
      SELECT 1 FROM test_run_items
      JOIN test_runs ON test_runs.id = test_run_items.test_run_id
      WHERE test_run_items.id = comments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          test_runs.assigned_to = auth.uid() OR
          has_app_access(auth.uid(), test_runs.app_id)
        )
    ))
  );

-- Users can insert comments if they can access the owner
CREATE POLICY "Users can create comments for accessible items"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (
    (owner_type = 'TEST_RUN' AND EXISTS (
      SELECT 1 FROM test_runs
      WHERE test_runs.id = comments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          assigned_to = auth.uid()
        )
    )) OR
    (owner_type = 'TEST_ITEM' AND EXISTS (
      SELECT 1 FROM test_run_items
      JOIN test_runs ON test_runs.id = test_run_items.test_run_id
      WHERE test_run_items.id = comments.owner_id
        AND (
          is_admin_or_master(auth.uid()) OR
          test_runs.assigned_to = auth.uid()
        )
    ))
  );

-- ==============================================
-- AUDIT LOGS POLICIES
-- ==============================================

-- ADMIN/MASTER can read all audit logs
CREATE POLICY "Admins and masters can read audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- TECNICO can read their own audit logs
CREATE POLICY "Tecnicos can read own audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND performed_by = auth.uid()
  );

-- All authenticated users can insert audit logs
CREATE POLICY "Authenticated users can create audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (performed_by = auth.uid());

-- ==============================================
-- APP PERMISSIONS POLICIES
-- ==============================================

-- ADMIN/MASTER can read all permissions
CREATE POLICY "Admins and masters can read all permissions"
  ON app_permissions FOR SELECT
  TO authenticated
  USING (is_admin_or_master(auth.uid()));

-- TECNICO can read their own permissions
CREATE POLICY "Tecnicos can read own permissions"
  ON app_permissions FOR SELECT
  TO authenticated
  USING (
    is_tecnico(auth.uid()) AND user_id = auth.uid()
  );

-- ADMIN/MASTER can insert permissions
CREATE POLICY "Admins and masters can create permissions"
  ON app_permissions FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can update permissions
CREATE POLICY "Admins and masters can update permissions"
  ON app_permissions FOR UPDATE
  TO authenticated
  USING (is_admin_or_master(auth.uid()))
  WITH CHECK (is_admin_or_master(auth.uid()));

-- ADMIN/MASTER can delete permissions
CREATE POLICY "Admins and masters can delete permissions"
  ON app_permissions FOR DELETE
  TO authenticated
  USING (is_admin_or_master(auth.uid()));