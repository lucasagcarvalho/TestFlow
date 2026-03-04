export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          cpf: string;
          role: 'MASTER' | 'ADMIN' | 'TECNICO';
          is_active: boolean;
          must_change_password: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          cpf: string;
          role: 'MASTER' | 'ADMIN' | 'TECNICO';
          is_active?: boolean;
          must_change_password?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          cpf?: string;
          role?: 'MASTER' | 'ADMIN' | 'TECNICO';
          is_active?: boolean;
          must_change_password?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      apps: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          image_url: string | null;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      app_test_templates: {
        Row: {
          id: string;
          app_id: string;
          title: string;
          description: string | null;
          order_index: number;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          title: string;
          description?: string | null;
          order_index?: number;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          title?: string;
          description?: string | null;
          order_index?: number;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
      test_runs: {
        Row: {
          id: string;
          app_id: string;
          status: 'AGUARDANDO' | 'ATRIBUIDO' | 'INICIADO' | 'CONCLUIDO' | 'APROVADO';
          assigned_to: string | null;
          approved_by: string | null;
          title: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          status: 'AGUARDANDO' | 'ATRIBUIDO' | 'INICIADO' | 'CONCLUIDO' | 'APROVADO';
          assigned_to?: string | null;
          approved_by?: string | null;
          title?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          status?: 'AGUARDANDO' | 'ATRIBUIDO' | 'INICIADO' | 'CONCLUIDO' | 'APROVADO';
          assigned_to?: string | null;
          approved_by?: string | null;
          title?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      test_run_items: {
        Row: {
          id: string;
          test_run_id: string;
          template_id: string | null;
          title: string;
          result: 'PENDENTE' | 'OK' | 'ERRO';
          comment: string | null;
          updated_by: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          test_run_id: string;
          template_id?: string | null;
          title: string;
          result?: 'PENDENTE' | 'OK' | 'ERRO';
          comment?: string | null;
          updated_by?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          test_run_id?: string;
          template_id?: string | null;
          title?: string;
          result?: 'PENDENTE' | 'OK' | 'ERRO';
          comment?: string | null;
          updated_by?: string | null;
          updated_at?: string;
          created_at?: string;
        };
      };
      attachments: {
        Row: {
          id: string;
          owner_type: 'TEST_RUN' | 'TEST_ITEM';
          owner_id: string;
          file_path: string;
          file_name: string | null;
          mime_type: string | null;
          size_bytes: number | null;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_type: 'TEST_RUN' | 'TEST_ITEM';
          owner_id: string;
          file_path: string;
          file_name?: string | null;
          mime_type?: string | null;
          size_bytes?: number | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_type?: 'TEST_RUN' | 'TEST_ITEM';
          owner_id?: string;
          file_path?: string;
          file_name?: string | null;
          mime_type?: string | null;
          size_bytes?: number | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          owner_type: 'TEST_RUN' | 'TEST_ITEM';
          owner_id: string;
          message: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_type: 'TEST_RUN' | 'TEST_ITEM';
          owner_id: string;
          message: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_type?: 'TEST_RUN' | 'TEST_ITEM';
          owner_id?: string;
          message?: string;
          created_by?: string | null;
          created_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string;
          action: string;
          performed_by: string | null;
          summary: string;
          before: any;
          after: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          entity_type: string;
          entity_id: string;
          action: string;
          performed_by?: string | null;
          summary: string;
          before?: any;
          after?: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          entity_type?: string;
          entity_id?: string;
          action?: string;
          performed_by?: string | null;
          summary?: string;
          before?: any;
          after?: any;
          created_at?: string;
        };
      };
      app_permissions: {
        Row: {
          id: string;
          app_id: string;
          user_id: string;
          can_access: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          user_id: string;
          can_access?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          user_id?: string;
          can_access?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {};
    Functions: {
      is_master: {
        Args: { uid: string };
        Returns: boolean;
      };
      is_admin: {
        Args: { uid: string };
        Returns: boolean;
      };
      is_tecnico: {
        Args: { uid: string };
        Returns: boolean;
      };
      is_admin_or_master: {
        Args: { uid: string };
        Returns: boolean;
      };
      get_user_role: {
        Args: { uid: string };
        Returns: string;
      };
      has_app_access: {
        Args: { uid: string; app_id: string };
        Returns: boolean;
      };
      can_modify_test_run: {
        Args: { uid: string; run_id: string };
        Returns: boolean;
      };
    };
    Enums: {};
  };
};
