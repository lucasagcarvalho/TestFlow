'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/session';
import { createAuditLog } from './audit';
import { revalidatePath } from 'next/cache';
import type { OwnerType } from '@/types/database';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export async function uploadAttachment(
  ownerType: OwnerType,
  ownerId: string,
  file: File
): Promise<{ success: boolean; attachmentId?: string; error?: string }> {
  try {
    const currentUser = await requireAuth();
    const supabase = await createServerSupabaseClient();

    if (file.size > MAX_FILE_SIZE) {
      return { success: false, error: 'Arquivo muito grande (máximo 10MB)' };
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return { success: false, error: 'Tipo de arquivo não permitido (apenas imagens)' };
    }

    const ext = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const filePath =
      ownerType === 'TEST_RUN'
        ? `test-runs/${ownerId}/${fileName}`
        : `test-items/${ownerId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('qa_attachments')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return { success: false, error: 'Erro ao fazer upload' };
    }

    const { data: attachment, error: dbError } = await supabase
      .from('attachments')
      .insert({
        owner_type: ownerType,
        owner_id: ownerId,
        file_path: filePath,
        file_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        uploaded_by: currentUser.id,
      })
      .select()
      .single();

    if (dbError || !attachment) {
      await supabase.storage.from('qa_attachments').remove([filePath]);
      return { success: false, error: 'Erro ao salvar anexo' };
    }

    await createAuditLog({
      entity_type: 'ATTACHMENT',
      entity_id: attachment.id,
      action: 'UPLOAD',
      summary: `Anexo "${file.name}" enviado`,
      after: { file_name: file.name, owner_type: ownerType, owner_id: ownerId },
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

    return { success: true, attachmentId: attachment.id };
  } catch (error) {
    console.error('Error uploading attachment:', error);
    return { success: false, error: 'Erro ao fazer upload' };
  }
}

export async function deleteAttachment(attachmentId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const currentUser = await requireAuth();
    const supabase = await createServerSupabaseClient();

    const { data: attachment } = await supabase
      .from('attachments')
      .select('file_path, file_name, uploaded_by, owner_type, owner_id')
      .eq('id', attachmentId)
      .maybeSingle();

    if (!attachment) {
      return { success: false, error: 'Anexo não encontrado' };
    }

    if (
      attachment.uploaded_by !== currentUser.id &&
      currentUser.role !== 'ADMIN' &&
      currentUser.role !== 'MASTER'
    ) {
      return { success: false, error: 'Sem permissão para deletar este anexo' };
    }

    const { error: deleteError } = await supabase
      .from('attachments')
      .delete()
      .eq('id', attachmentId);

    if (deleteError) {
      return { success: false, error: 'Erro ao deletar anexo' };
    }

    await supabase.storage.from('qa_attachments').remove([attachment.file_path]);

    await createAuditLog({
      entity_type: 'ATTACHMENT',
      entity_id: attachmentId,
      action: 'REMOVE',
      summary: `Anexo "${attachment.file_name}" removido`,
      before: attachment,
    });

    if (attachment.owner_type === 'TEST_RUN') {
      revalidatePath(`/test-runs/${attachment.owner_id}`);
    } else {
      const { data: item } = await supabase
        .from('test_run_items')
        .select('test_run_id')
        .eq('id', attachment.owner_id)
        .maybeSingle();
      if (item) {
        revalidatePath(`/test-runs/${item.test_run_id}`);
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erro ao deletar anexo' };
  }
}

export async function getSignedUrl(filePath: string): Promise<{
  success: boolean;
  url?: string;
  error?: string;
}> {
  try {
    await requireAuth();
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.storage
      .from('qa_attachments')
      .createSignedUrl(filePath, 3600);

    if (error || !data) {
      return { success: false, error: 'Erro ao gerar URL' };
    }

    return { success: true, url: data.signedUrl };
  } catch (error) {
    return { success: false, error: 'Erro ao gerar URL' };
  }
}
