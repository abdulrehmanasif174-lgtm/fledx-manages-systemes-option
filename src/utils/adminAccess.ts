export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER';

export type SharingStatus =
  | 'NOT_SHARED'
  | 'SHARING_PENDING'
  | 'SHARED_SUCCESSFULLY'
  | 'SHARING_FAILED'
  | 'ACCESS_REVOKED';

export type AdminAccountStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DEACTIVATED'
  | 'REMOVED';

export const FLEDX_ADMIN_MODULES = [
  'dashboard',
  'riders',
  'bikes',
  'assignments',
  'mechanics',
  'oilChanges',
  'documents',
  'fines',
  'disputes',
  'chat',
  'reports',
  'trash',
  'logs',
  'admins',
  'settings',
  'sync',
] as const;

export type AdminModuleKey = (typeof FLEDX_ADMIN_MODULES)[number];

export interface AdminModulePermission {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
}

export type AdminPermissionsMap = Partial<Record<AdminModuleKey, AdminModulePermission>>;

export const CENTRAL_DRIVE_ROOT_NAME = 'FLEDX Master Fleet System';

export const CENTRAL_DRIVE_SUBFOLDERS = [
  'Riders',
  'Rider Documents',
  'Rider Photos',
  'Bikes',
  'Bike Photos',
  'Mechanics',
  'Mechanic Documents',
  'Invoices',
  'Maintenance',
  'Oil Changes',
  'Other Attachments',
  'Archived Files',
] as const;

export type CentralDriveFolderName = (typeof CENTRAL_DRIVE_SUBFOLDERS)[number];

export const SHARING_STATUS_LABELS: Record<SharingStatus, string> = {
  NOT_SHARED: 'Not Shared',
  SHARING_PENDING: 'Sharing Pending',
  SHARED_SUCCESSFULLY: 'Shared Successfully',
  SHARING_FAILED: 'Sharing Failed',
  ACCESS_REVOKED: 'Access Revoked',
};

export const ADMIN_USERS_EXTENDED_HEADERS = [
  'AdminID',
  'AdminName',
  'AdminEmail',
  'PasswordHash',
  'PINHash',
  'Role',
  'IsActive',
  'CreatedAt',
  'Account_Status',
  'Permissions_JSON',
  'Drive_Sharing_Status',
  'Sheet_Sharing_Status',
  'Drive_Permission_ID',
  'Sheet_Permission_ID',
  'Drive_Share_Error',
  'Sheet_Share_Error',
  'Approved_By',
  'Approved_At',
  'Last_Login',
  'Last_Activity',
  'Updated_At',
  'Google_UID',
] as const;

export function normalizeGmail(raw: unknown): string {
  return String(raw || '').trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  const normalized = normalizeGmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

export function normalizeAdminRole(raw: unknown): AdminRole {
  const up = String(raw || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (up === 'SUPER_ADMIN' || up === 'SUPERADMIN') return 'SUPER_ADMIN';
  if (up === 'VIEWER' || up === 'READ_ONLY' || up === 'READONLY') return 'VIEWER';
  return 'ADMIN';
}

export function normalizeSharingStatus(raw: unknown): SharingStatus {
  const up = String(raw || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (up === 'SHARING_PENDING' || up === 'PENDING') return 'SHARING_PENDING';
  if (up === 'SHARED_SUCCESSFULLY' || up === 'SHARED' || up === 'ACTIVE') return 'SHARED_SUCCESSFULLY';
  if (up === 'SHARING_FAILED' || up === 'FAILED' || up === 'ERROR') return 'SHARING_FAILED';
  if (up === 'ACCESS_REVOKED' || up === 'REVOKED') return 'ACCESS_REVOKED';
  return 'NOT_SHARED';
}

export function normalizeAccountStatus(raw: unknown, isActiveFallback?: unknown): AdminAccountStatus {
  const up = String(raw || '').trim().toUpperCase();
  if (up === 'PENDING') return 'PENDING';
  if (up === 'DEACTIVATED' || up === 'INACTIVE' || up === 'SUSPENDED') return 'DEACTIVATED';
  if (up === 'REMOVED' || up === 'DELETED') return 'REMOVED';
  if (up === 'APPROVED' || up === 'ACTIVE') return 'APPROVED';
  if (String(isActiveFallback ?? 'TRUE').trim().toUpperCase() === 'FALSE') return 'DEACTIVATED';
  return 'APPROVED';
}

export function getDefaultPermissionsForRole(role: AdminRole): Record<AdminModuleKey, AdminModulePermission> {
  const result = {} as Record<AdminModuleKey, AdminModulePermission>;
  for (const mod of FLEDX_ADMIN_MODULES) {
    if (role === 'SUPER_ADMIN') {
      result[mod] = { view: true, add: true, edit: true, delete: true };
    } else if (role === 'VIEWER') {
      const restricted = mod === 'admins' || mod === 'settings' || mod === 'trash';
      result[mod] = { view: !restricted, add: false, edit: false, delete: false };
    } else {
      const superOnly = mod === 'admins' || mod === 'settings' || mod === 'trash';
      result[mod] = {
        view: !superOnly,
        add: !superOnly,
        edit: !superOnly,
        delete: mod === 'riders' || mod === 'bikes' || mod === 'documents' || mod === 'oilChanges',
      };
    }
  }
  return result;
}

export function parseAdminPermissions(raw: unknown, role: AdminRole): Record<AdminModuleKey, AdminModulePermission> {
  const defaults = getDefaultPermissionsForRole(role);
  if (role === 'SUPER_ADMIN') return defaults;
  let parsed: Record<string, any> | null = null;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    parsed = raw as Record<string, any>;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const json = JSON.parse(raw);
      if (json && typeof json === 'object' && !Array.isArray(json)) {
        parsed = json as Record<string, any>;
      }
    } catch {
      parsed = null;
    }
  }
  if (!parsed) return defaults;

  for (const mod of FLEDX_ADMIN_MODULES) {
    const entry = parsed[mod];
    if (entry && typeof entry === 'object') {
      if (role === 'VIEWER') {
        defaults[mod] = {
          view: Boolean(entry.view),
          add: false,
          edit: false,
          delete: false,
        };
      } else {
        // Admins cannot self-elevate to manage other admins
        const canAccessAdmins = mod === 'admins' ? false : Boolean(entry.view);
        defaults[mod] = {
          view: canAccessAdmins,
          add: mod === 'admins' ? false : Boolean(entry.add),
          edit: mod === 'admins' ? false : Boolean(entry.edit),
          delete: mod === 'admins' ? false : Boolean(entry.delete),
        };
      }
    }
  }
  return defaults;
}

export function hasModulePermission(
  admin: Record<string, unknown> | null | undefined,
  moduleKey: AdminModuleKey,
  op: keyof AdminModulePermission = 'view'
): boolean {
  if (!admin) return false;
  const role = normalizeAdminRole(admin.Role);
  if (role === 'SUPER_ADMIN') return true;
  if (role === 'VIEWER' && op !== 'view') return false;
  if (moduleKey === 'admins') return false;
  const perms = parseAdminPermissions(admin.Permissions_JSON || admin.Permissions, role);
  return Boolean(perms[moduleKey]?.[op]);
}

export function sanitizeAdminForClient(admin: Record<string, unknown>): Record<string, unknown> {
  const role = normalizeAdminRole(admin.Role);
  const copy: Record<string, unknown> = { ...admin };
  const hasPin = Boolean(copy.PINHash && String(copy.PINHash).includes('$'));
  delete copy.PasswordHash;
  delete copy.PINHash;
  const accountStatus = normalizeAccountStatus(copy.Account_Status, copy.IsActive);
  const permissions = parseAdminPermissions(copy.Permissions_JSON, role);
  return {
    ...copy,
    Role: role,
    hasPin,
    HasPIN: hasPin,
    Account_Status: accountStatus,
    Drive_Sharing_Status: normalizeSharingStatus(copy.Drive_Sharing_Status),
    Sheet_Sharing_Status: normalizeSharingStatus(copy.Sheet_Sharing_Status),
    Drive_Share_Error: String(copy.Drive_Share_Error || ''),
    Sheet_Share_Error: String(copy.Sheet_Share_Error || ''),
    Permissions: permissions,
    Permissions_JSON: JSON.stringify(permissions),
  };
}

export function mapRoleToGooglePermissionRole(role: AdminRole): 'writer' | 'reader' {
  return role === 'VIEWER' ? 'reader' : 'writer';
}

export function getSharingStatusLabel(status: unknown): string {
  return SHARING_STATUS_LABELS[normalizeSharingStatus(status)] || 'Not Shared';
}
