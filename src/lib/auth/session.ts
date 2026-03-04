import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/database';

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return profile;
}

export async function requireAuth(): Promise<Profile> {
  const profile = await getCurrentUser();

  if (!profile) {
    throw new Error('Unauthorized');
  }

  if (!profile.is_active) {
    throw new Error('User account is inactive');
  }

  return profile;
}

export async function requireRole(allowedRoles: Profile['role'][]): Promise<Profile> {
  const profile = await requireAuth();

  if (!allowedRoles.includes(profile.role)) {
    throw new Error('Insufficient permissions');
  }

  return profile;
}
