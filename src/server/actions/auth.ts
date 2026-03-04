'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { normalizeCPF, isValidCPF } from '@/lib/utils/cpf';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function signIn(formData: {
  identifier: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServerSupabaseClient();
    let email = formData.identifier;

    if (isValidCPF(formData.identifier)) {
      const cpf = normalizeCPF(formData.identifier);
      const adminClient = createAdminSupabaseClient();

      const { data: profile } = await adminClient
        .from('profiles')
        .select('email, is_active')
        .eq('cpf', cpf)
        .maybeSingle();

      if (!profile) {
        return { success: false, error: 'Credenciais inválidas' };
      }

      const profileData = profile as { email: string; is_active: boolean };

      if (!profileData.is_active) {
        return { success: false, error: 'Usuário inativo' };
      }

      email = profileData.email;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: formData.password,
    });

    if (error) {
      return { success: false, error: 'Credenciais inválidas' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('must_change_password')
      .eq('id', data.user.id)
      .single();

    if (profile?.must_change_password) {
      redirect('/first-access');
    }

    return { success: true };
  } catch (error: any) {
    if (error.message === 'NEXT_REDIRECT') {
      throw error;
    }
    return { success: false, error: 'Erro ao fazer login' };
  }
}

export async function signOut() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function changePassword(formData: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: 'Não autenticado' };
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email!,
      password: formData.currentPassword,
    });

    if (signInError) {
      return { success: false, error: 'Senha atual incorreta' };
    }

    const { error } = await supabase.auth.updateUser({
      password: formData.newPassword,
    });

    if (error) {
      return { success: false, error: 'Erro ao alterar senha' };
    }

    await supabase
      .from('profiles')
      .update({ must_change_password: false })
      .eq('id', user.id);

    revalidatePath('/');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao alterar senha' };
  }
}
