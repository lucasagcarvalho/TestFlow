'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAuth, requireRole } from '@/lib/auth/session';
import { createAuditLog } from './audit';
import { revalidatePath } from 'next/cache';
import type { TestRunStatus, TestItemResult } from '@/types/database';

interface CreateTestRunData {
  app_id: string;
  title?: string;
  notes?: string;
  assigned_to?: string;
}

export async function createTestRun(data: CreateTestRunData): Promise<{
  success: boolean;
  testRunId?: string;
  error?: string;
}> {
  try {
    const currentUser = await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const status: TestRunStatus = data.assigned_to ? 'ATRIBUIDO' : 'AGUARDANDO';

    const { data: testRun, error: runError } = await supabase
      .from('test_runs')
      .insert({
        app_id: data.app_id,
        title: data.title,
        notes: data.notes,
        assigned_to: data.assigned_to,
        status,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (runError || !testRun) {
      return { success: false, error: 'Erro ao criar test run' };
    }

    const { data: templates } = await supabase
      .from('app_test_templates')
      .select('*')
      .eq('app_id', data.app_id)
      .eq('is_active', true)
      .order('order_index', { ascending: true });

    if (templates && templates.length > 0) {
      const items = templates.map((template) => ({
        test_run_id: testRun.id,
        template_id: template.id,
        title: template.title,
        result: 'PENDENTE' as TestItemResult,
      }));

      await supabase.from('test_run_items').insert(items);
    }

    await createAuditLog({
      entity_type: 'TEST_RUN',
      entity_id: testRun.id,
      action: 'CREATE',
      summary: `Test run "${data.title || 'Novo teste'}" criado`,
      after: data,
    });

    revalidatePath('/test-runs');

    return { success: true, testRunId: testRun.id };
  } catch (error) {
    console.error('Error creating test run:', error);
    return { success: false, error: 'Erro ao criar test run' };
  }
}

export async function updateTestRunStatus(
  testRunId: string,
  status: TestRunStatus,
  approvedBy?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireAuth();
    const supabase = await createServerSupabaseClient();

    const { data: testRun } = await supabase
      .from('test_runs')
      .select('status, assigned_to, app_id')
      .eq('id', testRunId)
      .maybeSingle();

    if (!testRun) {
      return { success: false, error: 'Test run não encontrado' };
    }

    if (status === 'APROVADO' && currentUser.role === 'TECNICO') {
      return { success: false, error: 'Apenas ADMIN/MASTER podem aprovar' };
    }

    if (currentUser.role === 'TECNICO' && testRun.assigned_to !== currentUser.id) {
      return { success: false, error: 'Sem permissão para alterar este test run' };
    }

    const updateData: any = { status };

    if (status === 'APROVADO') {
      updateData.approved_by = approvedBy || currentUser.id;
    }

    const { error } = await supabase.from('test_runs').update(updateData).eq('id', testRunId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar status' };
    }

    await createAuditLog({
      entity_type: 'TEST_RUN',
      entity_id: testRunId,
      action: 'STATUS_CHANGE',
      summary: `Status alterado de ${testRun.status} para ${status}`,
      before: { status: testRun.status },
      after: { status, approved_by: updateData.approved_by },
    });

    revalidatePath('/test-runs');
    revalidatePath(`/test-runs/${testRunId}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar status' };
  }
}

export async function assignTestRun(
  testRunId: string,
  assignedTo: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireRole(['ADMIN', 'MASTER']);
    const supabase = await createServerSupabaseClient();

    const { data: before } = await supabase
      .from('test_runs')
      .select('assigned_to, status')
      .eq('id', testRunId)
      .maybeSingle();

    const newStatus: TestRunStatus = 'ATRIBUIDO';

    const { error } = await supabase
      .from('test_runs')
      .update({ assigned_to: assignedTo, status: newStatus })
      .eq('id', testRunId);

    if (error) {
      return { success: false, error: 'Erro ao atribuir test run' };
    }

    await createAuditLog({
      entity_type: 'TEST_RUN',
      entity_id: testRunId,
      action: 'ASSIGN',
      summary: `Test run atribuído a técnico`,
      before: { assigned_to: before?.assigned_to },
      after: { assigned_to: assignedTo },
    });

    revalidatePath('/test-runs');
    revalidatePath(`/test-runs/${testRunId}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atribuir test run' };
  }
}

export async function updateTestRunItem(
  itemId: string,
  data: {
    result?: TestItemResult;
    comment?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireAuth();
    const supabase = await createServerSupabaseClient();

    const { data: item } = await supabase
      .from('test_run_items')
      .select('test_run_id, title, result, comment')
      .eq('id', itemId)
      .maybeSingle();

    if (!item) {
      return { success: false, error: 'Item não encontrado' };
    }

    const { data: testRun } = await supabase
      .from('test_runs')
      .select('assigned_to, status')
      .eq('id', item.test_run_id)
      .maybeSingle();

    if (currentUser.role === 'TECNICO') {
      if (!testRun || testRun.assigned_to !== currentUser.id) {
        return { success: false, error: 'Sem permissão para editar este item' };
      }
      if (testRun.status === 'APROVADO') {
        return { success: false, error: 'Test run já aprovado' };
      }
    }

    const { error } = await supabase
      .from('test_run_items')
      .update({ ...data, updated_by: currentUser.id })
      .eq('id', itemId);

    if (error) {
      return { success: false, error: 'Erro ao atualizar item' };
    }

    await createAuditLog({
      entity_type: 'TEST_ITEM',
      entity_id: itemId,
      action: 'UPDATE',
      summary: `Item "${item.title}" atualizado`,
      before: { result: item.result, comment: item.comment },
      after: data,
    });

    revalidatePath(`/test-runs/${item.test_run_id}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao atualizar item' };
  }
}

export async function addComment(
  ownerType: 'TEST_RUN' | 'TEST_ITEM',
  ownerId: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentUser = await requireAuth();
    const supabase = await createServerSupabaseClient();

    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        owner_type: ownerType,
        owner_id: ownerId,
        message,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (error || !comment) {
      return { success: false, error: 'Erro ao adicionar comentário' };
    }

    await createAuditLog({
      entity_type: 'COMMENT',
      entity_id: comment.id,
      action: 'CREATE',
      summary: `Comentário adicionado`,
      after: { message, owner_type: ownerType, owner_id: ownerId },
    });

    if (ownerType === 'TEST_RUN') {
      revalidatePath(`/test-runs/${ownerId}`);
    } else {
      const { data: item } = await supabase
        .from('test_run_items')
        .select('test_run_id')
        .eq('id', ownerId)
        .maybeSingle();
      if (item) {
        revalidatePath(`/test-runs/${item.test_run_id}`);
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao adicionar comentário' };
  }
}
