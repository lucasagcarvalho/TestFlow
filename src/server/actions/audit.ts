'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/session';
import type { AuditAction, AuditEntityType } from '@/types/database';

export async function createAuditLog(params: {
  entity_type: AuditEntityType;
  entity_id: string;
  action: AuditAction;
  summary: string;
  before?: any;
  after?: any;
}): Promise<void> {
  try {
    const profile = await requireAuth();
    const supabase = await createServerSupabaseClient();

    await supabase.from('audit_logs').insert({
      entity_type: params.entity_type,
      entity_id: params.entity_id,
      action: params.action,
      performed_by: profile.id,
      summary: params.summary,
      before: params.before || null,
      after: params.after || null,
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}
