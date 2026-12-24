import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const ADMIN_SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days sliding
const SECRET_FILE_PATH = path.resolve(process.cwd(), 'data', 'admin_session_secret.key');

let cachedSessionSecret: string | null = null;

function getSessionSecret(): string {
  if (cachedSessionSecret) return cachedSessionSecret;
  const envSecret = String(process.env.FLEDX_SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) {
    cachedSessionSecret = envSecret;
    return cachedSessionSecret;
  }
  try {
    if (fs.existsSync(SECRET_FILE_PATH)) {
      const existing = fs.readFileSync(SECRET_FILE_PATH, 'utf8').trim();
      if (existing.length >= 32) {
        cachedSessionSecret = existing;
        return cachedSessionSecret;
      }
    }
    fs.mkdirSync(path.dirname(SECRET_FILE_PATH), { recursive: true });
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(SECRET_FILE_PATH, generated, { mode: 0o600 });
    cachedSessionSecret = generated;
    return cachedSessionSecret;
  } catch {
    cachedSessionSecret = 'fledx-fallback-runtime-session-secret-2026';
    return cachedSessionSecret;
  }
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex');
}

export function generateSignedAdminToken(adminId: string, sessionId: string): string {
  const randomPart = crypto.randomBytes(24).toString('hex');
  const payload = `${sessionId}.${adminId}.${randomPart}`;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('hex')
    .slice(0, 32);
  return `fad_${payload}.${sig}`;
}

export function verifySignedAdminTokenFormat(token: string): { sessionId: string; adminId: string } | null {
  if (!token || !token.startsWith('fad_')) return null;
  const body = token.slice(4);
  const parts = body.split('.');
  if (parts.length !== 4) return null;
  const [sessionId, adminId, randomPart, providedSig] = parts;
  const payload = `${sessionId}.${adminId}.${randomPart}`;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('hex')
    .slice(0, 32);
  if (providedSig.length !== expectedSig.length) return null;
  try {
    const ok = crypto.timingSafeEqual(Buffer.from(providedSig), Buffer.from(expectedSig));
    return ok ? { sessionId, adminId } : null;
  } catch {
    return null;
  }
}

export function ensureAdminSessionCollections(db: Record<string, any>): boolean {
  let dirty = false;
  if (!Array.isArray(db.Admin_Sessions)) {
    db.Admin_Sessions = [];
    dirty = true;
  }
  if (!Array.isArray(db.Admin_Login_History)) {
    db.Admin_Login_History = [];
    dirty = true;
  }
  if (!db.Sessions || typeof db.Sessions !== 'object') {
    db.Sessions = {};
    dirty = true;
  }
  return dirty;
}

export function ensureAdminPins(
  db: Record<string, any>,
  hashSecretFn: (plain: string) => string
): boolean {
  let dirty = false;
  const defaultPin = String(process.env.FLEDX_ADMIN_PIN || '1234').trim();
  for (const admin of db.Admin_Users || []) {
    if (!admin.PINHash || !String(admin.PINHash).includes('$')) {
      admin.PINHash = hashSecretFn(defaultPin);
      dirty = true;
    }
  }
  return dirty;
}

export function recordAdminLoginHistory(
  db: Record<string, any>,
  entry: {
    adminId: string;
    adminName: string;
    adminEmail: string;
    eventType:
      | 'LOGIN_SUCCESS'
      | 'LOGIN_FAILED'
      | 'LOGOUT'
      | 'LOGOUT_ALL'
      | 'SESSION_REFRESH'
      | 'SESSION_EXPIRED'
      | 'REVOKED';
    authMethod: string;
    deviceInfo?: string;
    details?: string;
    timestamp: string;
    generateIdFn: (prefix: string) => string;
  }
) {
  ensureAdminSessionCollections(db);
  db.Admin_Login_History.push({
    History_ID: entry.generateIdFn('ALH'),
    Admin_ID: entry.adminId,
    Admin_Name: entry.adminName,
    Admin_Email: entry.adminEmail,
    Event_Type: entry.eventType,
    Auth_Method: entry.authMethod,
    Device_Info: entry.deviceInfo || 'Admin Web Browser',
    Details: entry.details || '',
    Timestamp: entry.timestamp,
  });
  if (db.Admin_Login_History.length > 500) {
    db.Admin_Login_History = db.Admin_Login_History.slice(-500);
  }
}

export function createPersistentAdminSession(
  db: Record<string, any>,
  admin: Record<string, any>,
  options: {
    authMethod: string;
    deviceInfo?: string;
    nowTs: string;
    generateIdFn: (prefix: string) => string;
  }
): { token: string; expiresAt: number; sessionId: string } {
  ensureAdminSessionCollections(db);
  const sessionId = options.generateIdFn('ASESS');
  const adminId = String(admin.AdminID || '').trim();
  const token = generateSignedAdminToken(adminId, sessionId);
  const expiresAt = Date.now() + ADMIN_SESSION_LIFETIME_MS;
  const expiresAtIso = new Date(expiresAt).toISOString();

  db.Sessions[token] = {
    token,
    type: 'ADMIN',
    subjectId: adminId,
    expiresAt,
  };

  db.Admin_Sessions.push({
    Session_ID: sessionId,
    Admin_ID: adminId,
    Admin_Name: String(admin.AdminName || ''),
    Admin_Email: String(admin.AdminEmail || ''),
    Role: String(admin.Role || 'ADMIN'),
    Token_Hash: hashSessionToken(token),
    Device_Info: options.deviceInfo || 'Admin Web Browser',
    Status: 'ACTIVE',
    Created_At: options.nowTs,
    Last_Active_At: options.nowTs,
    Refreshed_At: options.nowTs,
    Expires_At: expiresAtIso,
    Expires_At_Ms: expiresAt,
    Revoked_At: '',
    Revoked_By: '',
    Revoke_Reason: '',
  });

  if (db.Admin_Sessions.length > 300) {
    const active = db.Admin_Sessions.filter((s: Record<string, any>) => s.Status === 'ACTIVE');
    const inactive = db.Admin_Sessions.filter((s: Record<string, any>) => s.Status !== 'ACTIVE').slice(-150);
    db.Admin_Sessions = [...inactive, ...active];
  }

  recordAdminLoginHistory(db, {
    adminId,
    adminName: String(admin.AdminName || ''),
    adminEmail: String(admin.AdminEmail || ''),
    eventType: 'LOGIN_SUCCESS',
    authMethod: options.authMethod,
    deviceInfo: options.deviceInfo,
    details: `Session ${sessionId} issued`,
    timestamp: options.nowTs,
    generateIdFn: options.generateIdFn,
  });

  return { token, expiresAt, sessionId };
}

export function findAdminAccountByIdentifier(
  db: Record<string, any>,
  identifier: string
): Record<string, any> | undefined {
  const clean = String(identifier || '').trim().toLowerCase();
  if (!clean) return undefined;
  return (db.Admin_Users || []).find((a: Record<string, any>) => {
    const id = String(a.AdminID || '').trim().toLowerCase();
    const email = String(a.AdminEmail || '').trim().toLowerCase();
    const name = String(a.AdminName || '').trim().toLowerCase();
    return id === clean || email === clean || name === clean;
  });
}

export function resolveAdminSession(
  db: Record<string, any>,
  token: unknown,
  options: {
    roles?: string[];
    nowTs: string;
    generateIdFn: (prefix: string) => string;
    saveDbFn: (d: Record<string, any>) => void;
  }
): { admin: Record<string, any>; session: { token: string; type: 'ADMIN'; subjectId: string; expiresAt: number }; persistentSession?: Record<string, any> } {
  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('UNAUTHORIZED: Missing admin session.');
  }
  const cleanToken = token.trim();
  ensureAdminSessionCollections(db);

  const tokenHash = hashSessionToken(cleanToken);
  const persistentRec = (db.Admin_Sessions || []).find(
    (s: Record<string, any>) => String(s.Token_Hash || '') === tokenHash
  );

  let memSess = db.Sessions?.[cleanToken];

  // Recover session seamlessly from persistent Admin_Sessions if memSess was absent (e.g., after container restart or Sheet restore)
  if (!memSess && persistentRec) {
    const recExpMs = Number(persistentRec.Expires_At_Ms || Date.parse(String(persistentRec.Expires_At || '')) || 0);
    if (String(persistentRec.Status || '').toUpperCase() === 'ACTIVE' && recExpMs > Date.now()) {
      memSess = {
        token: cleanToken,
        type: 'ADMIN',
        subjectId: String(persistentRec.Admin_ID || ''),
        expiresAt: recExpMs,
      };
      db.Sessions[cleanToken] = memSess;
    }
  }

  if (persistentRec && String(persistentRec.Status || '').toUpperCase() !== 'ACTIVE') {
    if (db.Sessions[cleanToken]) {
      delete db.Sessions[cleanToken];
      options.saveDbFn(db);
    }
    throw new Error(
      `UNAUTHORIZED: Admin session was ${String(persistentRec.Status || 'REVOKED').toLowerCase()}. Please sign in again.`
    );
  }

  if (!memSess || memSess.type !== 'ADMIN') {
    throw new Error('UNAUTHORIZED: Invalid or expired admin session.');
  }

  const nowMs = Date.now();
  if (nowMs > Number(memSess.expiresAt || 0)) {
    delete db.Sessions[cleanToken];
    if (persistentRec && persistentRec.Status === 'ACTIVE') {
      persistentRec.Status = 'EXPIRED';
      recordAdminLoginHistory(db, {
        adminId: String(persistentRec.Admin_ID || memSess.subjectId || ''),
        adminName: String(persistentRec.Admin_Name || ''),
        adminEmail: String(persistentRec.Admin_Email || ''),
        eventType: 'SESSION_EXPIRED',
        authMethod: 'TOKEN_CHECK',
        details: `Session ${persistentRec.Session_ID || ''} expired naturally`,
        timestamp: options.nowTs,
        generateIdFn: options.generateIdFn,
      });
    }
    options.saveDbFn(db);
    throw new Error('UNAUTHORIZED: Invalid or expired admin session.');
  }

  const targetId = String(memSess.subjectId || '').trim().toUpperCase();
  const admin = (db.Admin_Users || []).find((a: Record<string, any>) => {
    const aid = String(a.AdminID || '').trim().toUpperCase();
    const aemail = String(a.AdminEmail || '').trim().toUpperCase();
    return aid === targetId || aemail === targetId;
  });

  if (!admin || String(admin.IsActive || 'TRUE').toUpperCase() !== 'TRUE') {
    throw new Error('UNAUTHORIZED: Admin account is inactive.');
  }

  const allowedRoles = options.roles || ['SUPER_ADMIN', 'ADMIN', 'VIEWER'];
  if (!allowedRoles.includes(String(admin.Role || 'ADMIN'))) {
    throw new Error('FORBIDDEN: Your role (' + admin.Role + ') does not permit this action.');
  }

  // Sliding window refresh if remaining lifetime is under 14 days
  const remainingMs = Number(memSess.expiresAt) - nowMs;
  if (remainingMs < 14 * 24 * 60 * 60 * 1000) {
    const nextExp = nowMs + ADMIN_SESSION_LIFETIME_MS;
    memSess.expiresAt = nextExp;
    if (persistentRec) {
      persistentRec.Expires_At_Ms = nextExp;
      persistentRec.Expires_At = new Date(nextExp).toISOString();
      persistentRec.Last_Active_At = options.nowTs;
    }
    options.saveDbFn(db);
  }

  return { admin, session: memSess, persistentSession: persistentRec };
}

export function refreshPersistentAdminSession(
  db: Record<string, any>,
  token: string,
  options: {
    deviceInfo?: string;
    nowTs: string;
    generateIdFn: (prefix: string) => string;
    saveDbFn: (d: Record<string, any>) => void;
  }
): { token: string; expiresAt: number; admin: Record<string, any> } {
  const { admin, session, persistentSession } = resolveAdminSession(db, token, {
    nowTs: options.nowTs,
    generateIdFn: options.generateIdFn,
    saveDbFn: options.saveDbFn,
  });
  const nextExp = Date.now() + ADMIN_SESSION_LIFETIME_MS;
  session.expiresAt = nextExp;
  if (persistentSession) {
    persistentSession.Expires_At_Ms = nextExp;
    persistentSession.Expires_At = new Date(nextExp).toISOString();
    persistentSession.Last_Active_At = options.nowTs;
    persistentSession.Refreshed_At = options.nowTs;
    if (options.deviceInfo) persistentSession.Device_Info = options.deviceInfo;
  }
  recordAdminLoginHistory(db, {
    adminId: String(admin.AdminID || ''),
    adminName: String(admin.AdminName || ''),
    adminEmail: String(admin.AdminEmail || ''),
    eventType: 'SESSION_REFRESH',
    authMethod: 'REFRESH',
    deviceInfo: options.deviceInfo,
    details: 'Admin session refreshed',
    timestamp: options.nowTs,
    generateIdFn: options.generateIdFn,
  });
  options.saveDbFn(db);
  return {
    token,
    expiresAt: nextExp,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role,
    },
  };
}

export function revokeCurrentAdminSession(
  db: Record<string, any>,
  token: string,
  nowTs: string,
  generateIdFn: (prefix: string) => string
) {
  ensureAdminSessionCollections(db);
  const clean = String(token || '').trim();
  if (!clean) return;
  const mem = db.Sessions?.[clean];
  const tokenHash = hashSessionToken(clean);
  const rec = (db.Admin_Sessions || []).find((s: Record<string, any>) => String(s.Token_Hash || '') === tokenHash);
  if (mem) delete db.Sessions[clean];
  if (rec) {
    rec.Status = 'REVOKED';
    rec.Revoked_At = nowTs;
    rec.Revoked_By = String(rec.Admin_Email || rec.Admin_ID || 'ADMIN');
    rec.Revoke_Reason = 'Signed out by Admin';
    recordAdminLoginHistory(db, {
      adminId: String(rec.Admin_ID || ''),
      adminName: String(rec.Admin_Name || ''),
      adminEmail: String(rec.Admin_Email || ''),
      eventType: 'LOGOUT',
      authMethod: 'SIGN_OUT',
      details: `Session ${rec.Session_ID} signed out`,
      timestamp: nowTs,
      generateIdFn,
    });
  }
}

export function revokeAllAdminSessionsForSubject(
  db: Record<string, any>,
  targetAdminId: string,
  performedBy: string,
  reason: string,
  nowTs: string,
  generateIdFn: (prefix: string) => string
): number {
  ensureAdminSessionCollections(db);
  const upperId = String(targetAdminId || '').trim().toUpperCase();
  let revokedCount = 0;

  for (const s of db.Admin_Sessions || []) {
    if (String(s.Admin_ID || '').trim().toUpperCase() === upperId && s.Status === 'ACTIVE') {
      s.Status = 'REVOKED';
      s.Revoked_At = nowTs;
      s.Revoked_By = performedBy;
      s.Revoke_Reason = reason;
      revokedCount++;
    }
  }
  for (const tok of Object.keys(db.Sessions || {})) {
    const sess = db.Sessions[tok];
    if (sess && sess.type === 'ADMIN' && String(sess.subjectId || '').trim().toUpperCase() === upperId) {
      delete db.Sessions[tok];
    }
  }

  const admin = (db.Admin_Users || []).find((a: Record<string, any>) => String(a.AdminID || '').toUpperCase() === upperId);
  recordAdminLoginHistory(db, {
    adminId: upperId,
    adminName: String(admin?.AdminName || upperId),
    adminEmail: String(admin?.AdminEmail || ''),
    eventType: 'LOGOUT_ALL',
    authMethod: 'ADMIN_SECURITY',
    details: `${reason} (${revokedCount} session(s) revoked)`,
    timestamp: nowTs,
    generateIdFn,
  });

  return revokedCount;
}
