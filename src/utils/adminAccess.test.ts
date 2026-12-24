import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeGmail,
  isValidEmailAddress,
  normalizeAdminRole,
  normalizeSharingStatus,
  normalizeAccountStatus,
  parseAdminPermissions,
  hasModulePermission,
  sanitizeAdminForClient,
  mapRoleToGooglePermissionRole,
  CENTRAL_DRIVE_SUBFOLDERS,
} from './adminAccess';

test('normalizeGmail and isValidEmailAddress validate emails cleanly', () => {
  assert.equal(normalizeGmail('  Admin1@Gmail.COM '), 'admin1@gmail.com');
  assert.equal(isValidEmailAddress('admin1@gmail.com'), true);
  assert.equal(isValidEmailAddress('bad-email'), false);
  assert.equal(isValidEmailAddress(''), false);
});

test('normalizeAdminRole maps role variants accurately', () => {
  assert.equal(normalizeAdminRole('super admin'), 'SUPER_ADMIN');
  assert.equal(normalizeAdminRole('read_only'), 'VIEWER');
  assert.equal(normalizeAdminRole('ADMIN'), 'ADMIN');
  assert.equal(normalizeAdminRole(''), 'ADMIN');
});

test('RBAC enforces strict backend permission boundaries', () => {
  const superAdmin = { Role: 'SUPER_ADMIN' };
  const viewer = { Role: 'VIEWER', Permissions_JSON: JSON.stringify({ riders: { view: true, add: true, edit: true, delete: true } }) };
  const admin = {
    Role: 'ADMIN',
    Permissions_JSON: JSON.stringify({
      riders: { view: true, add: true, edit: false, delete: false },
      admins: { view: true, add: true, edit: true, delete: true },
    }),
  };

  assert.equal(hasModulePermission(superAdmin, 'admins', 'delete'), true);
  assert.equal(hasModulePermission(viewer, 'riders', 'view'), true);
  assert.equal(hasModulePermission(viewer, 'riders', 'edit'), false);
  assert.equal(hasModulePermission(viewer, 'riders', 'delete'), false);
  assert.equal(hasModulePermission(admin, 'riders', 'add'), true);
  assert.equal(hasModulePermission(admin, 'riders', 'edit'), false);
  // Admins cannot elevate into admins module
  assert.equal(hasModulePermission(admin, 'admins', 'view'), false);
  assert.equal(hasModulePermission(admin, 'admins', 'add'), false);
});

test('sanitizeAdminForClient strips secrets and normalizes sharing fields', () => {
  const safe = sanitizeAdminForClient({
    AdminID: 'ADM-1',
    AdminName: 'Ops Lead',
    AdminEmail: 'ops@gmail.com',
    PasswordHash: 'scrypt$secret',
    PINHash: 'scrypt$pin',
    Role: 'VIEWER',
    IsActive: 'TRUE',
    Drive_Sharing_Status: 'shared',
    Sheet_Sharing_Status: 'failed',
  });
  assert.equal('PasswordHash' in safe, false);
  assert.equal('PINHash' in safe, false);
  assert.equal(safe.hasPin, true);
  assert.equal(safe.Drive_Sharing_Status, 'SHARED_SUCCESSFULLY');
  assert.equal(safe.Sheet_Sharing_Status, 'SHARING_FAILED');
  assert.equal(safe.Account_Status, 'APPROVED');
  assert.equal(mapRoleToGooglePermissionRole('VIEWER'), 'reader');
  assert.equal(mapRoleToGooglePermissionRole('ADMIN'), 'writer');
  assert.equal(normalizeSharingStatus('revoked'), 'ACCESS_REVOKED');
  assert.equal(normalizeAccountStatus('', 'FALSE'), 'DEACTIVATED');
  assert.equal(parseAdminPermissions('{invalid', 'VIEWER').riders.edit, false);
  assert.equal(CENTRAL_DRIVE_SUBFOLDERS.length, 12);
});
