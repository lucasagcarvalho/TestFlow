import { requireRole } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const actionLabels: Record<string, string> = {
  CREATE: 'Criação',
  UPDATE: 'Atualização',
  DELETE: 'Exclusão',
  ASSIGN: 'Atribuição',
  STATUS_CHANGE: 'Mudança de Status',
  APPROVE: 'Aprovação',
  RESET_PASSWORD: 'Reset de Senha',
  DEACTIVATE: 'Desativação',
  ROLE_CHANGE: 'Mudança de Perfil',
  REORDER: 'Reordenação',
  UPLOAD: 'Upload',
  REMOVE: 'Remoção',
};

export default async function AuditPage() {
  await requireRole(['ADMIN', 'MASTER']);
  const supabase = await createServerSupabaseClient();

  const { data: logs } = await supabase
    .from('audit_logs')
    .select('*, performed_by_profile:profiles!audit_logs_performed_by_fkey(full_name)')
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Auditoria</h1>
        <p className="text-muted-foreground">Histórico de ações do sistema</p>
      </div>

      {logs && logs.length > 0 ? (
        <div className="space-y-3">
          {logs.map((log) => (
            <Card key={log.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{log.entity_type}</Badge>
                      <Badge variant="secondary">{actionLabels[log.action] || log.action}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(log.created_at).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-sm">{log.summary}</p>
                    {log.performed_by_profile && (
                      <p className="text-xs text-muted-foreground">
                        Por: {log.performed_by_profile.full_name}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Nenhum registro de auditoria encontrado</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
