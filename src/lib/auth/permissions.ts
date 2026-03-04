import type { UserRole } from '@/types/database';

export const ROLE_HIERARCHY = {
  MASTER: 3,
  ADMIN: 2,
  TECNICO: 1,
} as const;

export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function isMaster(role: UserRole): boolean {
  return role === 'MASTER';
}

export function isAdmin(role: UserRole): boolean {
  return role === 'ADMIN';
}

export function isTecnico(role: UserRole): boolean {
  return role === 'TECNICO';
}

export function isAdminOrMaster(role: UserRole): boolean {
  return role === 'ADMIN' || role === 'MASTER';
}

export function canManageUsers(role: UserRole): boolean {
  return isAdminOrMaster(role);
}

export function canManageApps(role: UserRole): boolean {
  return isAdminOrMaster(role);
}

export function canApproveTests(role: UserRole): boolean {
  return isAdminOrMaster(role);
}

export function canViewAuditLogs(role: UserRole): boolean {
  return isAdminOrMaster(role);
}

export function canPromoteToAdmin(userRole: UserRole, targetRole: UserRole): boolean {
  if (!isMaster(userRole)) return false;
  return targetRole !== 'MASTER';
}

export function canViewUser(viewerRole: UserRole, targetRole: UserRole): boolean {
  if (isMaster(viewerRole)) return true;
  if (isAdmin(viewerRole)) return targetRole !== 'MASTER';
  return false;
}

export function canEditUser(editorRole: UserRole, targetRole: UserRole): boolean {
  if (isMaster(editorRole)) return true;
  if (isAdmin(editorRole)) return targetRole !== 'MASTER';
  return false;
}

export const PERMISSIONS = {
  hasRole,
  isMaster,
  isAdmin,
  isTecnico,
  isAdminOrMaster,
  canManageUsers,
  canManageApps,
  canApproveTests,
  canViewAuditLogs,
  canPromoteToAdmin,
  canViewUser,
  canEditUser,
} as const;
