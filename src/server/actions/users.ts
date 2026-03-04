'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/session';
import { generateTemporaryPassword } from '@/lib/utils/password';
import { normalizeCPF } from '@/lib/utils/cpf';
import { createAuditLog } from './audit';
import { revalidatePath } from 'next/cache';
import type { UserRole } from '@/types/database';

interface CreateUserData {
  full_name: string;
  email: string;
  cpf: string;
  role: UserRole;
}

export async function createUser(data: CreateUserData): Promise<{
  success: boolean;
  temporaryPassword?: string;
  error?: string;
}> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);

    if (data.role === 'MASTER' && currentUser.role !== 'MASTER') {
      return { success: false, error: 'Apenas MASTER pode criar usuários MASTER' };
    }

    const adminClient = createAdminSupabaseClient();
    const temporaryPassword = generateTemporaryPassword();
    const normalizedCPF = normalizeCPF(data.cpf);

    const { data: existingProfile } = await adminClient
      .from('profiles')
      .select('id')
      .or(`email.eq.${data.email},cpf.eq.${normalizedCPF}`)
      .maybeSingle();

    if (existingProfile) {
      return { success: false, error: 'Email ou CPF já cadastrado' };
    }

    const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
      email: data.email,
      password: temporaryPassword,
      email_confirm: true,
    });

    if (authError || !authUser.user) {
      return { success: false, error: 'Erro ao criar usuário' };
    }

    const { error: profileError } = await adminClient.from('profiles').insert({
      id: authUser.user.id,
      full_name: data.full_name,
      email: data.email,
      cpf: normalizedCPF,
      role: data.role,
      is_active: true,
      must_change_password: true,
    });

    if (profileError) {
      await adminClient.auth.admin.deleteUser(authUser.user.id);
      return { success: false, error: 'Erro ao criar perfil' };
    }

    await createAuditLog({
      entity_type: 'USER',
      entity_id: authUser.user.id,
      action: 'CREATE',
      summary: `Usuário ${data.full_name} (${data.role}) criado`,
      after: { email: data.email, role: data.role },
    });

    revalidatePath('/admin/users');

    return { success: true, temporaryPassword };
  } catch (error) {
    console.error('Error creating user:', error);
    return { success: false, error: 'Erro ao criar usuário' };
  }
}

export async function updateUserStatus(
  userId: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);
    const adminClient = createAdminSupabaseClient();

    const { data: targetUser } = await adminClient
      .from('profiles')
      .select('role, full_name')
      .eq('id', userId)
      .maybeSingle();

    if (!targetUser) {
      return { success: false, error: 'Usuário não encontrado' };
    }

    if (targetUser.role === 'MASTER' && currentUser.role !== 'MASTER') {
      return { success: false, error: 'Apenas MASTER pode desativar usuários MASTER' };
    }

    const { error } = await adminClient
      .from('profiles')
      .update({ is_active: isActive })
      .eq('id', userId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar status' };
    }

    await createAuditLog({
      entity_type: 'USER',
      entity_id: userId,
      action: 'DEACTIVATE',
      summary: `Usuário ${targetUser.full_name} ${isActive ? 'ativado' : 'desativado'}`,
      before: { is_active: !isActive },
      after: { is_active: isActive },
    });

    revalidatePath('/admin/users');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar status' };
  }
}

export async function updateUserRole(
  userId: string,
  newRole: UserRole
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireRole(['MASTER']);
    const adminClient = createAdminSupabaseClient();

    const { data: targetUser } = await adminClient
      .from('profiles')
      .select('role, full_name')
      .eq('id', userId)
      .maybeSingle();

    if (!targetUser) {
      return { success: false, error: 'Usuário não encontrado' };
    }

    const { error } = await adminClient
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar role' };
    }

    await createAuditLog({
      entity_type: 'USER',
      entity_id: userId,
      action: 'ROLE_CHANGE',
      summary: `Role de ${targetUser.full_name} alterado de ${targetUser.role} para ${newRole}`,
      before: { role: targetUser.role },
      after: { role: newRole },
    });

    revalidatePath('/admin/users');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar role' };
  }
}

export async function resetUserPassword(userId: string): Promise<{
  success: boolean;
  temporaryPassword?: string;
  error?: string;
}> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const adminClient = createAdminSupabaseClient();

    const { data: targetUser } = await adminClient
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .maybeSingle();

    if (!targetUser) {
      return { success: false, error: 'Usuário não encontrado' };
    }

    const temporaryPassword = generateTemporaryPassword();

    const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
      password: temporaryPassword,
    });

    if (updateError) {
      return { success: false, error: 'Erro ao resetar senha' };
    }

    await adminClient
      .from('profiles')
      .update({ must_change_password: true })
      .eq('id', userId);

    await createAuditLog({
      entity_type: 'USER',
      entity_id: userId,
      action: 'RESET_PASSWORD',
      summary: `Senha de ${targetUser.full_name} resetada`,
    });

    revalidatePath('/admin/users');

    return { success: true, temporaryPassword };
  } catch (error) {
    return { success: false, error: 'Erro ao resetar senha' };
  }
}
