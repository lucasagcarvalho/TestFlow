export type UserRole = 'MASTER' | 'ADMIN' | 'TECNICO';

export type TestRunStatus =
  | 'AGUARDANDO'
  | 'ATRIBUIDO'
  | 'INICIADO'
  | 'CONCLUIDO'
  | 'APROVADO';

export type TestItemResult = 'PENDENTE' | 'OK' | 'ERRO';

export type OwnerType = 'TEST_RUN' | 'TEST_ITEM';

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'ASSIGN'
  | 'STATUS_CHANGE'
  | 'APPROVE'
  | 'RESET_PASSWORD'
  | 'DEACTIVATE'
  | 'ROLE_CHANGE'
  | 'DELETE'
  | 'REORDER'
  | 'UPLOAD'
  | 'REMOVE';

export type AuditEntityType =
  | 'APP'
  | 'TEST_RUN'
  | 'TEST_ITEM'
  | 'USER'
  | 'TEMPLATE'
  | 'ATTACHMENT'
  | 'COMMENT'
  | 'PERMISSION';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  cpf: string;
  role: UserRole;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
}

export interface App {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  created_by_profile?: Profile;
}

export interface AppTestTemplate {
  id: string;
  app_id: string;
  title: string;
  description: string | null;
  order_index: number;
  is_active: boolean;
  created_by: string;
  created_at: string;
  app?: App;
}

export interface TestRun {
  id: string;
  app_id: string;
  status: TestRunStatus;
  assigned_to: string | null;
  approved_by: string | null;
  title: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  app?: App;
  assigned_to_profile?: Profile;
  approved_by_profile?: Profile;
  created_by_profile?: Profile;
  items?: TestRunItem[];
  attachments?: Attachment[];
  comments?: Comment[];
}

export interface TestRunItem {
  id: string;
  test_run_id: string;
  template_id: string | null;
  title: string;
  result: TestItemResult;
  comment: string | null;
  updated_by: string | null;
  updated_at: string;
  created_at: string;
  test_run?: TestRun;
  updated_by_profile?: Profile;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  owner_type: OwnerType;
  owner_id: string;
  file_path: string;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  uploaded_by: string;
  created_at: string;
  uploaded_by_profile?: Profile;
  signed_url?: string;
}

export interface Comment {
  id: string;
  owner_type: OwnerType;
  owner_id: string;
  message: string;
  created_by: string;
  created_at: string;
  created_by_profile?: Profile;
}

export interface AuditLog {
  id: string;
  entity_type: AuditEntityType;
  entity_id: string;
  action: AuditAction;
  performed_by: string;
  summary: string;
  before: any;
  after: any;
  created_at: string;
  performed_by_profile?: Profile;
}

export interface AppPermission {
  id: string;
  app_id: string;
  user_id: string;
  can_access: boolean;
  created_by: string;
  created_at: string;
  app?: App;
  user?: Profile;
  created_by_profile?: Profile;
}
