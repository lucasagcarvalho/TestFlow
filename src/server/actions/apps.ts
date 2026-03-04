'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/session';
import { createAuditLog } from './audit';
import { revalidatePath } from 'next/cache';

interface CreateAppData {
  name: string;
  description?: string;
  image_url?: string;
}

interface CreateTemplateData {
  app_id: string;
  title: string;
  description?: string;
}

export async function createApp(data: CreateAppData): Promise<{
  success: boolean;
  appId?: string;
  error?: string;
}> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: app, error } = await supabase
      .from('apps')
      .insert({
        name: data.name,
        description: data.description,
        image_url: data.image_url,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (error || !app) {
      return { success: false, error: 'Erro ao criar app' };
    }

    await createAuditLog({
      entity_type: 'APP',
      entity_id: app.id,
      action: 'CREATE',
      summary: `App "${data.name}" criado`,
      after: data,
    });

    revalidatePath('/apps');

    return { success: true, appId: app.id };
  } catch (error) {
    return { success: false, error: 'Erro ao criar app' };
  }
}

export async function updateApp(
  appId: string,
  data: Partial<CreateAppData>
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: before } = await supabase
      .from('apps')
      .select('name, description, image_url')
      .eq('id', appId)
      .maybeSingle();

    const { error } = await supabase.from('apps').update(data).eq('id', appId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar app' };
    }

    await createAuditLog({
      entity_type: 'APP',
      entity_id: appId,
      action: 'UPDATE',
      summary: `App "${data.name || before?.name}" atualizado`,
      before,
      after: data,
    });

    revalidatePath('/apps');
    revalidatePath(`/apps/${appId}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar app' };
  }
}

export async function toggleAppStatus(
  appId: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: app } = await supabase
      .from('apps')
      .select('name')
      .eq('id', appId)
      .maybeSingle();

    const { error } = await supabase.from('apps').update({ is_active: isActive }).eq('id', appId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar status' };
    }

    await createAuditLog({
      entity_type: 'APP',
      entity_id: appId,
      action: 'UPDATE',
      summary: `App "${app?.name}" ${isActive ? 'ativado' : 'desativado'}`,
      before: { is_active: !isActive },
      after: { is_active: isActive },
    });

    revalidatePath('/apps');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar status' };
  }
}

export async function createTemplate(data: CreateTemplateData): Promise<{
  success: boolean;
  templateId?: string;
  error?: string;
}> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: maxOrder } = await supabase
      .from('app_test_templates')
      .select('order_index')
      .eq('app_id', data.app_id)
      .order('order_index', { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextOrder = (maxOrder?.order_index || 0) + 1;

    const { data: template, error } = await supabase
      .from('app_test_templates')
      .insert({
        app_id: data.app_id,
        title: data.title,
        description: data.description,
        order_index: nextOrder,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (error || !template) {
      return { success: false, error: 'Erro ao criar template' };
    }

    await createAuditLog({
      entity_type: 'TEMPLATE',
      entity_id: template.id,
      action: 'CREATE',
      summary: `Template "${data.title}" criado`,
      after: data,
    });

    revalidatePath(`/apps/${data.app_id}`);

    return { success: true, templateId: template.id };
  } catch (error) {
    return { success: false, error: 'Erro ao criar template' };
  }
}

export async function updateTemplate(
  templateId: string,
  data: { title?: string; description?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: before } = await supabase
      .from('app_test_templates')
      .select('title, description, app_id')
      .eq('id', templateId)
      .maybeSingle();

    const { error } = await supabase.from('app_test_templates').update(data).eq('id', templateId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar template' };
    }

    await createAuditLog({
      entity_type: 'TEMPLATE',
      entity_id: templateId,
      action: 'UPDATE',
      summary: `Template "${data.title || before?.title}" atualizado`,
      before,
      after: data,
    });

    if (before?.app_id) {
      revalidatePath(`/apps/${before.app_id}`);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar template' };
  }
}

export async function reorderTemplates(
  appId: string,
  templateIds: string[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    for (let i = 0; i < templateIds.length; i++) {
      await supabase
        .from('app_test_templates')
        .update({ order_index: i })
        .eq('id', templateIds[i]);
    }

    await createAuditLog({
      entity_type: 'TEMPLATE',
      entity_id: appId,
      action: 'REORDER',
      summary: `Templates reordenados`,
      after: { order: templateIds },
    });

    revalidatePath(`/apps/${appId}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao reordenar templates' };
  }
}

export async function deleteTemplate(templateId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: template } = await supabase
      .from('app_test_templates')
      .select('title, app_id')
      .eq('id', templateId)
      .maybeSingle();

    const { error } = await supabase.from('app_test_templates').delete().eq('id', templateId);

    if (error) {
      return { success: false, error: 'Erro ao deletar template' };
    }

    await createAuditLog({
      entity_type: 'TEMPLATE',
      entity_id: templateId,
      action: 'DELETE',
      summary: `Template "${template?.title}" deletado`,
      before: template,
    });

    if (template?.app_id) {
      revalidatePath(`/apps/${template.app_id}`);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao deletar template' };
  }
}

export async function setAppPermissions(
  appId: string,
  userIds: string[]
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    await supabase.from('app_permissions').delete().eq('app_id', appId);

    if (userIds.length > 0) {
      const permissions = userIds.map((userId) => ({
        app_id: appId,
        user_id: userId,
        can_access: true,
        created_by: currentUser.id,
      }));

      const { error } = await supabase.from('app_permissions').insert(permissions);

      if (error) {
        return { success: false, error: 'Erro ao definir permissões' };
      }
    }

    await createAuditLog({
      entity_type: 'PERMISSION',
      entity_id: appId,
      action: 'UPDATE',
      summary: `Permissões do app atualizadas (${userIds.length} técnicos)`,
      after: { user_ids: userIds },
    });

    revalidatePath(`/apps/${appId}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao definir permissões' };
  }
}
