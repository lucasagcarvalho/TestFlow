import { requireAuth } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList, CircleCheck as CheckCircle2, Clock, CircleAlert as AlertCircle } from 'lucide-react';

export default async function DashboardPage() {
  const user = await requireAuth();
  const supabase = await createServerSupabaseClient();

  const { data: pendingRuns } = await supabase
    .from('test_runs')
    .select('id')
    .eq('status', 'AGUARDANDO')
    .limit(1000);

  const { data: myRuns } = await supabase
    .from('test_runs')
    .select('id')
    .eq('assigned_to', user.id)
    .in('status', ['ATRIBUIDO', 'INICIADO'])
    .limit(1000);

  const { data: completedRuns } = await supabase
    .from('test_runs')
    .select('id')
    .eq('status', 'CONCLUIDO')
    .limit(1000);

  const { data: approvedRuns } = await supabase
    .from('test_runs')
    .select('id')
    .eq('status', 'APROVADO')
    .limit(1000);

  const stats = [
    {
      title: 'Aguardando Atribuição',
      value: pendingRuns?.length || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      title: 'Atribuídas a Mim',
      value: myRuns?.length || 0,
      icon: ClipboardList,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Aguardando Aprovação',
      value: completedRuns?.length || 0,
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Aprovadas',
      value: approvedRuns?.length || 0,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Bem-vindo, {user.full_name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <a
            href="/apps"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Ver Aplicativos</p>
              <p className="text-sm text-muted-foreground">Gerenciar apps</p>
            </div>
          </a>

          <a
            href="/test-runs"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Rodadas de Teste</p>
              <p className="text-sm text-muted-foreground">Ver todos os testes</p>
            </div>
          </a>

          {(user.role === 'ADMIN' || user.role === 'MASTER') && (
            <a
              href="/admin/users"
              className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Gerenciar Usuários</p>
                <p className="text-sm text-muted-foreground">Administração</p>
              </div>
            </a>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
