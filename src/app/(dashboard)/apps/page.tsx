import { requireAuth } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default async function AppsPage() {
  const user = await requireAuth();
  const supabase = await createServerSupabaseClient();

  const { data: apps } = await supabase
    .from('apps')
    .select('*, created_by_profile:profiles!apps_created_by_fkey(full_name)')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Aplicativos</h1>
          <p className="text-muted-foreground">Gerencie os aplicativos do sistema</p>
        </div>
        {(user.role === 'ADMIN' || user.role === 'MASTER') && (
          <Button asChild>
            <Link href="/apps/new">
              <Plus className="h-4 w-4 mr-2" />
              Novo App
            </Link>
          </Button>
        )}
      </div>

      {apps && apps.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <Card key={app.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{app.name}</span>
                  {!app.is_active && (
                    <span className="text-xs text-muted-foreground">(Inativo)</span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {app.description || 'Sem descrição'}
                </p>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/apps/${app.id}`}>Ver Detalhes</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">Nenhum aplicativo cadastrado</p>
            {(user.role === 'ADMIN' || user.role === 'MASTER') && (
              <Button asChild>
                <Link href="/apps/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeiro App
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
