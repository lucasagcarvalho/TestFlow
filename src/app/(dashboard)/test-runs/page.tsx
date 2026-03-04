import { requireAuth } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import Link from 'next/link';

const statusLabels = {
  AGUARDANDO: 'Aguardando',
  ATRIBUIDO: 'Atribuído',
  INICIADO: 'Iniciado',
  CONCLUIDO: 'Concluído',
  APROVADO: 'Aprovado',
};

const statusColors = {
  AGUARDANDO: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  ATRIBUIDO: 'bg-blue-100 text-blue-800 border-blue-200',
  INICIADO: 'bg-purple-100 text-purple-800 border-purple-200',
  CONCLUIDO: 'bg-orange-100 text-orange-800 border-orange-200',
  APROVADO: 'bg-green-100 text-green-800 border-green-200',
};

export default async function TestRunsPage() {
  const user = await requireAuth();
  const supabase = await createServerSupabaseClient();

  const { data: testRuns } = await supabase
    .from('test_runs')
    .select(`
      *,
      app:apps(name),
      assigned_to_profile:profiles!test_runs_assigned_to_fkey(full_name),
      created_by_profile:profiles!test_runs_created_by_fkey(full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rodadas de Teste</h1>
          <p className="text-muted-foreground">Acompanhe todas as rodadas de teste</p>
        </div>
        {(user.role === 'ADMIN' || user.role === 'MASTER') && (
          <Button asChild>
            <Link href="/test-runs/new">
              <Plus className="h-4 w-4 mr-2" />
              Nova Rodada
            </Link>
          </Button>
        )}
      </div>

      {testRuns && testRuns.length > 0 ? (
        <div className="space-y-4">
          {testRuns.map((run) => (
            <Card key={run.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">
                        {run.title || `Teste de ${run.app?.name}`}
                      </h3>
                      <Badge variant="outline" className={statusColors[run.status as keyof typeof statusColors]}>
                        {statusLabels[run.status as keyof typeof statusLabels]}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <strong>App:</strong> {run.app?.name || 'N/A'}
                      </p>
                      {run.assigned_to_profile && (
                        <p>
                          <strong>Atribuído a:</strong> {run.assigned_to_profile.full_name}
                        </p>
                      )}
                      <p>
                        <strong>Criado por:</strong> {run.created_by_profile?.full_name || 'N/A'}
                      </p>
                      <p>
                        <strong>Data:</strong>{' '}
                        {new Date(run.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/test-runs/${run.id}`}>Ver Detalhes</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">Nenhuma rodada de teste cadastrada</p>
            {(user.role === 'ADMIN' || user.role === 'MASTER') && (
              <Button asChild>
                <Link href="/test-runs/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeira Rodada
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
