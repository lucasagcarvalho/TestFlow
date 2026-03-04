import { requireRole } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';

const roleLabels = {
  MASTER: 'Master',
  ADMIN: 'Administrador',
  TECNICO: 'Técnico',
};

const roleColors = {
  MASTER: 'bg-purple-100 text-purple-800 border-purple-200',
  ADMIN: 'bg-blue-100 text-blue-800 border-blue-200',
  TECNICO: 'bg-green-100 text-green-800 border-green-200',
};

export default async function UsersPage() {
  const user = await requireRole(['ADMIN', 'MASTER']);
  const supabase = await createServerSupabaseClient();

  let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });

  if (user.role === 'ADMIN') {
    query = query.neq('role', 'MASTER');
  }

  const { data: users } = await query;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gerenciar Usuários</h1>
          <p className="text-muted-foreground">Administre os usuários do sistema</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Novo Usuário
        </Button>
      </div>

      {users && users.length > 0 ? (
        <div className="grid gap-4">
          {users.map((profile) => (
            <Card key={profile.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{profile.full_name}</h3>
                      <Badge variant="outline" className={roleColors[profile.role as keyof typeof roleColors]}>
                        {roleLabels[profile.role as keyof typeof roleLabels]}
                      </Badge>
                      {!profile.is_active && (
                        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                          Inativo
                        </Badge>
                      )}
                      {profile.must_change_password && (
                        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                          Troca de senha pendente
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <strong>Email:</strong> {profile.email}
                      </p>
                      <p>
                        <strong>CPF:</strong>{' '}
                        {profile.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                      </p>
                      <p>
                        <strong>Cadastrado em:</strong>{' '}
                        {new Date(profile.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Editar
                    </Button>
                    <Button
                      variant={profile.is_active ? 'destructive' : 'default'}
                      size="sm"
                    >
                      {profile.is_active ? 'Desativar' : 'Ativar'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Nenhum usuário encontrado</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
