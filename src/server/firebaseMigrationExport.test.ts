import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSanitizedFirestoreExport } from './firebaseMigrationExport.ts';

test('buildSanitizedFirestoreExport maps all 12 required collections and strips secrets', () => {
  const bundle = buildSanitizedFirestoreExport({
    Riders: [
      {
        RiderID: 'RDR-101',
        FullName: 'Ali Khan',
        Mobile: '+971501234567',
        PINHash: 'SUPER_SECRET_HASH',
        Status: 'ACTIVE',
        ProfilePhotoFileID: 'drive-photo-1',
      } as never,
    ],
    Bikes: [
      {
        BikeID: 'BIKE-201',
        RegistrationNumber: 'AD 9988',
        BikeStatus: 'AVAILABLE',
        MulkiyaFileID: 'drive-mulk-1',
        MulkiyaExpiry: '2028-01-01',
      } as never,
    ],
    Live_Assigned_Bikes: [
      {
        AssignmentID: 'ASN-1',
        RiderID: 'RDR-101',
        BikeID: 'BIKE-999', // intentionally missing to test warning
        AssignmentStatus: 'ACTIVE',
      } as never,
    ],
    Admin_Users: [
      {
        AdminID: 'ADM-1',
        AdminName: 'Super',
        AdminEmail: 'admin@fledx.ae',
        PasswordHash: 'SECRET_PW',
        PINHash: 'SECRET_PIN',
        Role: 'SUPER_ADMIN',
        IsActive: 'TRUE',
      } as never,
    ],
  });

  const required = [
    'riders', 'bikes', 'mechanics', 'assignments', 'documents', 'mulkiya',
    'oil_changes', 'admins', 'registration_requests', 'activity_logs',
    'deleted_records', 'system_config',
  ];
  for (const col of required) {
    assert.ok(col in bundle.collections, `Missing exported collection ${col}`);
  }

  const serialized = JSON.stringify(bundle);
  assert.ok(!serialized.includes('SUPER_SECRET_HASH'), 'PINHash must be stripped');
  assert.ok(!serialized.includes('SECRET_PW'), 'PasswordHash must be stripped');
  assert.ok(!serialized.includes('SECRET_PIN'), 'Admin PINHash must be stripped');
  assert.equal(bundle.collections.riders[0].data.profilePhotoFileId, 'drive-photo-1');
  assert.equal(bundle.collections.mulkiya[0].data.driveFileId, 'drive-mulk-1');
  assert.ok(
    bundle.relationshipWarnings.some((w) => w.includes('BIKE-999')),
    'Should warn about dangling bike reference'
  );
});

test('buildSanitizedFirestoreExport deduplicates duplicate IDs cleanly', () => {
  const bundle = buildSanitizedFirestoreExport({
    Bikes: [
      { BikeID: 'BIKE-1', RegistrationNumber: 'A1', BikeStatus: 'AVAILABLE' } as never,
      { BikeID: 'BIKE-1', RegistrationNumber: 'A1-DUP', BikeStatus: 'ASSIGNED' } as never,
    ],
  });
  assert.equal(bundle.collections.bikes.length, 1);
  assert.equal(bundle.collections.bikes[0].data.registrationNumber, 'A1');
});
