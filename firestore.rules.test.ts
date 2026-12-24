import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const blueprint = JSON.parse(fs.readFileSync(path.resolve('firebase-blueprint.json'), 'utf8'));
const rulesPath = fs.existsSync(path.resolve('firestore.rules')) ? 'firestore.rules' : 'DRAFT_firestore.rules';
const rules = fs.readFileSync(path.resolve(rulesPath), 'utf8');

test('all 12 required FLEDX collections are declared in firebase-blueprint.json and firestore.rules', () => {
  const requiredCollections = [
    'riders',
    'bikes',
    'mechanics',
    'assignments',
    'documents',
    'mulkiya',
    'oil_changes',
    'admins',
    'registration_requests',
    'activity_logs',
    'deleted_records',
    'system_config',
  ];
  for (const col of requiredCollections) {
    assert.ok(
      Object.keys(blueprint.firestore).some((p) => p.startsWith(`/${col}/`)),
      `Missing blueprint path for /${col}/`
    );
    assert.ok(rules.includes(`match /${col}/{`), `Missing rules match block for /${col}/`);
  }
});

test('security rules enforce default deny, email verification, and prevent self-role escalation', () => {
  assert.ok(rules.includes("rules_version = '2';"), 'Rules version 2 required');
  assert.ok(rules.includes('match /{document=**} {\n      allow read, write: if false;'), 'Default deny required');
  assert.ok(rules.includes('request.auth.token.email_verified == true'), 'Email verification required');
  assert.ok(!rules.includes('allow read: if isSignedIn();'), 'Blanket read forbidden');
  assert.ok(!rules.includes('allow list: if isSignedIn();'), 'Blanket list forbidden');
  assert.ok(!rules.includes('request.auth.token.role'), 'Custom token role claim forbidden');
  assert.ok(rules.includes("incoming().status == 'PENDING'"), 'Registration requests must start PENDING');
  assert.ok(rules.includes('data.createdAt == request.time'), 'Strict server timestamp on create required');
  assert.ok(rules.includes('data.updatedAt == request.time'), 'Strict server timestamp on update required');
  assert.ok(rules.includes('allow update, delete: if false;'), 'Activity logs must be append-only');
});

test('rules enforce strict key allowlists and path ID hardening on every entity', () => {
  const helpers = [
    'isValidAdminUser',
    'isValidRider',
    'isValidBike',
    'isValidMechanic',
    'isValidAssignment',
    'isValidHandover',
    'isValidReceiving',
    'isValidDocument',
    'isValidMulkiya',
    'isValidOilChange',
    'isValidRegistrationRequest',
    'isValidActivityLog',
    'isValidDeletedRecord',
    'isValidSystemConfig',
    'isValidBackupMetadata',
  ];
  for (const fn of helpers) {
    assert.ok(rules.includes(`function ${fn}(data)`), `Missing validation helper ${fn}`);
  }
  assert.ok(rules.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')"), 'ID regex hardening required');
});
