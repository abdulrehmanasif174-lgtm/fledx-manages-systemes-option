import crypto from 'node:crypto';
import type { RiderAccountStatus } from '../utils/fineInvoiceData.ts';

export interface EngineContext {
  loadDb: () => Record<string, any>;
  saveDb: (db: Record<string, any>) => void;
  withLock: <T>(fn: () => Promise<T> | T) => Promise<T>;
  nowDubai: () => string;
  generateId: (prefix: string) => string;
  hashSecret: (plain: string) => string;
  verifySecret: (plain: string, stored: unknown) => boolean;
  requireRider: (db: Record<string, any>, token: unknown) => { rider: Record<string, any>; session: Record<string, any> };
  requireAdmin: (
    db: Record<string, any>,
    token: unknown,
    roles?: string[]
  ) => { admin: Record<string, any>; session: Record<string, any> };
  createSession: (
    db: Record<string, any>,
    type: 'RIDER' | 'ADMIN' | 'MECHANIC' | 'OIL_MECHANIC',
    subjectId: string
  ) => { token: string; expiresAt: number };
  purgeSubjectSessions: (db: Record<string, any>, subjectId: string) => void;
  logActivity: (db: Record<string, any>, userType: string, userId: string, action: string, description: string) => void;
  addNotification: (
    db: Record<string, any>,
    riderId: string,
    title: string,
    message: string,
    type: string,
    dedupeKey?: string
  ) => void;
  triggerSync: () => void;
  ok: (message: string, data?: unknown) => any;
  err: (message: string, data?: unknown, errorCode?: string) => any;
}

export function sha256Hex(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

export function normalizeAccountStatus(rider: Record<string, any>): RiderAccountStatus {
  const acct = String(rider.Account_Status || '').trim().toLowerCase();
  if (acct === 'active') return 'Active';
  if (acct === 'inactive') return 'Inactive';
  if (acct === 'suspended') return 'Suspended';
  if (acct === 'removed') return 'Removed';

  const legacyStatus = String(rider.Status || '').trim().toUpperCase();
  if (String(rider.Is_Deleted || '').toUpperCase() === 'TRUE' || legacyStatus === 'REMOVED') return 'Removed';
  if (legacyStatus === 'SUSPENDED') return 'Suspended';
  if (legacyStatus === 'INACTIVE' || legacyStatus === 'REJECTED') return 'Inactive';
  return 'Active';
}

export function getBlockedAccountMessage(rider: Record<string, any>): string | null {
  const acct = normalizeAccountStatus(rider);
  const legacy = String(rider.Status || '').trim().toUpperCase();
  if (acct === 'Removed' || String(rider.Is_Deleted || '').toUpperCase() === 'TRUE') {
    return 'Your rider account has been deactivated/removed. Contact FLEDX Admin Operations.';
  }
  if (acct === 'Suspended' || legacy === 'SUSPENDED') {
    return 'Your account is suspended. Contact FLEDX Fleet Admin Operations.';
  }
  if (acct === 'Inactive' || legacy === 'INACTIVE') {
    return 'Your account is currently inactive. Contact FLEDX Admin to reactivate.';
  }
  if (legacy === 'PENDING') {
    return 'Your registration is awaiting Admin approval.';
  }
  if (legacy === 'REJECTED') {
    return `Registration rejected${rider.RejectionReason ? `: ${rider.RejectionReason}` : '.'}`;
  }
  if (legacy !== 'APPROVED') {
    return 'Account status does not permit login.';
  }
  return null;
}

export function recordRiderSession(
  db: Record<string, any>,
  params: {
    riderId: string;
    token: string;
    expiresAt: number;
    deviceInfo?: string;
    createdAt: string;
  }
) {
  if (!Array.isArray(db.Rider_Sessions)) db.Rider_Sessions = [];
  const tokenHash = sha256Hex(params.token);
  db.Rider_Sessions.push({
    Session_ID: `RSESS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    Rider_ID: params.riderId.toUpperCase(),
    Token_Hash: tokenHash,
    Device_Info: params.deviceInfo || 'Rider Web/PWA',
    Status: 'ACTIVE',
    Created_At: params.createdAt,
    Last_Active_At: params.createdAt,
    Expires_At: new Date(params.expiresAt).toISOString(),
    Revoked_At: '',
    Revoked_By: '',
    Revoke_Reason: '',
  });
}

export function isRiderTokenRevoked(db: Record<string, any>, token: string): boolean {
  const tokenHash = sha256Hex(token);
  const rec = (db.Rider_Sessions || []).find((s: Record<string, any>) => String(s.Token_Hash || '') === tokenHash);
  if (!rec) return false;
  return String(rec.Status || '').toUpperCase() === 'REVOKED';
}

export function revokeAllRiderSessions(
  db: Record<string, any>,
  riderId: string,
  revokedBy: string,
  reason: string,
  ts: string,
  keepToken?: string
) {
  const target = riderId.trim().toUpperCase();
  const keepHash = keepToken ? sha256Hex(keepToken) : '';

  if (Array.isArray(db.Rider_Sessions)) {
    for (const s of db.Rider_Sessions) {
      if (
        String(s.Rider_ID || '').toUpperCase() === target &&
        String(s.Status || '').toUpperCase() === 'ACTIVE' &&
        (!keepHash || String(s.Token_Hash || '') !== keepHash)
      ) {
        s.Status = 'REVOKED';
        s.Revoked_At = ts;
        s.Revoked_By = revokedBy;
        s.Revoke_Reason = reason;
      }
    }
  }

  for (const tok of Object.keys(db.Sessions || {})) {
    const sess = db.Sessions[tok];
    if (
      sess &&
      String(sess.type || '') === 'RIDER' &&
      String(sess.subjectId || '').toUpperCase() === target &&
      (!keepToken || tok !== keepToken)
    ) {
      delete db.Sessions[tok];
    }
  }
}

export function appendAccountAudit(
  db: Record<string, any>,
  entry: {
    riderId: string;
    action: string;
    previousStatus?: string;
    newStatus?: string;
    performedBy: string;
    reason?: string;
    ts: string;
  }
) {
  if (!Array.isArray(db.Rider_Account_Audit)) db.Rider_Account_Audit = [];
  db.Rider_Account_Audit.unshift({
    Audit_ID: `RAA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    Rider_ID: entry.riderId.toUpperCase(),
    Action: entry.action,
    Previous_Status: entry.previousStatus || '',
    New_Status: entry.newStatus || '',
    Performed_By: entry.performedBy,
    Reason: entry.reason || '',
    Created_At: entry.ts,
  });
}

function normalizePhoneCompare(phone: unknown): string {
  return String(phone || '').replace(/\D+/g, '');
}

function phoneMatches(storedMobile: unknown, inputMobile: unknown): boolean {
  const a = normalizePhoneCompare(storedMobile);
  const b = normalizePhoneCompare(inputMobile);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 9 && b.length >= 9) {
    return a.slice(-9) === b.slice(-9);
  }
  return false;
}

function getFineSmsSettings(db: Record<string, any>): { smsEnabled: boolean; smsWebhookUrl: string } {
  const row = (db.Settings || []).find((s: Record<string, any>) => String(s.Key) === 'FINE_SETTINGS_JSON');
  if (!row || !row.Value) return { smsEnabled: false, smsWebhookUrl: '' };
  try {
    const parsed = JSON.parse(String(row.Value));
    return {
      smsEnabled: Boolean(parsed.smsEnabled),
      smsWebhookUrl: String(parsed.smsWebhookUrl || '').trim(),
    };
  } catch {
    return { smsEnabled: false, smsWebhookUrl: '' };
  }
}

export async function handleRiderAccountAction(
  ctx: EngineContext,
  action: string,
  payload: Record<string, any>
): Promise<any | null> {
  switch (action) {
    case 'adminGetRiderAccounts': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      const q = String(payload.search || '').trim().toLowerCase();
      const statusFilter = String(payload.status || 'ALL').trim();

      const liveByRider = new Map<string, Record<string, any>>();
      for (const a of db.Live_Assigned_Bikes || []) {
        if (String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE') {
          liveByRider.set(String(a.RiderID || '').toUpperCase(), a);
        }
      }

      const accounts = (db.Riders || [])
        .map((r: Record<string, any>) => {
          const rid = String(r.RiderID || '').toUpperCase();
          const assign = liveByRider.get(rid);
          const acctStatus = normalizeAccountStatus(r);
          const activeSessions = (db.Rider_Sessions || []).filter(
            (s: Record<string, any>) =>
              String(s.Rider_ID || '').toUpperCase() === rid && String(s.Status || '').toUpperCase() === 'ACTIVE'
          );
          const memSessions = Object.values(db.Sessions || {}).filter(
            (s: any) => s.type === 'RIDER' && String(s.subjectId || '').toUpperCase() === rid && Date.now() <= s.expiresAt
          ).length;

          return {
            RiderID: r.RiderID,
            FullName: r.FullName || '',
            Mobile: r.Mobile || '',
            Email: r.Email || '',
            Project: r.Project || '',
            Status: r.Status || '',
            Account_Status: acctStatus,
            BikeNumber: assign?.RegistrationNumber || '',
            BikeID: assign?.BikeID || '',
            Force_Password_Reset: String(r.Force_Password_Reset || 'FALSE').toUpperCase() === 'TRUE',
            LastLogin: r.LastLogin || '',
            Password_Updated_At: r.Password_Updated_At || '',
            Active_Session_Count: Math.max(activeSessions.length, memSessions),
            Suspension_Reason: r.Account_Status_Reason || r.RejectionReason || '',
          };
        })
        .filter((item: any) => {
          if (statusFilter !== 'ALL' && item.Account_Status !== statusFilter) return false;
          if (!q) return true;
          return (
            String(item.RiderID || '').toLowerCase().includes(q) ||
            String(item.FullName || '').toLowerCase().includes(q) ||
            String(item.Mobile || '').toLowerCase().includes(q) ||
            String(item.BikeNumber || '').toLowerCase().includes(q)
          );
        });

      const resetRequests = (db.Password_Reset_Requests || []).slice(0, 100);
      const auditLogs = (db.Rider_Account_Audit || []).slice(0, 150);
      return ctx.ok('Rider accounts loaded.', { accounts, resetRequests, auditLogs });
    }

    case 'adminSetRiderAccountStatus': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const riderId = String(payload.RiderID || '').trim().toUpperCase();
        const nextStatus = String(payload.Account_Status || '').trim() as RiderAccountStatus;
        const reason = String(payload.Reason || '').trim();

        if (!['Active', 'Inactive', 'Suspended', 'Removed'].includes(nextStatus)) {
          return ctx.err('Account_Status must be Active, Inactive, Suspended, or Removed.');
        }
        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) return ctx.err('Rider not found.');

        const prevStatus = normalizeAccountStatus(rider);
        const ts = ctx.nowDubai();
        rider.Account_Status = nextStatus;
        rider.Account_Status_Reason = reason;
        rider.UpdatedAt = ts;

        if (nextStatus === 'Active') {
          rider.Status = 'APPROVED';
          rider.Is_Deleted = 'FALSE';
        } else if (nextStatus === 'Suspended') {
          rider.Status = 'SUSPENDED';
        } else if (nextStatus === 'Inactive') {
          rider.Status = 'INACTIVE';
        } else if (nextStatus === 'Removed') {
          rider.Status = 'REMOVED';
          rider.Is_Deleted = 'TRUE';
          rider.Deleted_At = ts;
          rider.Deleted_By = String(admin.AdminEmail || admin.AdminID);
          rider.Delete_Reason = reason || 'Account marked Removed by Admin';
        }

        if (nextStatus !== 'Active') {
          revokeAllRiderSessions(
            db,
            riderId,
            String(admin.AdminEmail || admin.AdminID),
            `Account set to ${nextStatus}${reason ? `: ${reason}` : ''}`,
            ts
          );
          ctx.addNotification(
            db,
            riderId,
            `Account ${nextStatus}`,
            `Your rider account status was updated to ${nextStatus}${reason ? `. Reason: ${reason}` : '.'}`,
            'ACCOUNT_STATUS'
          );
        } else {
          ctx.addNotification(
            db,
            riderId,
            'Account Reactivated',
            'Your FLEDX rider account has been reactivated. You may sign in normally.',
            'ACCOUNT_STATUS'
          );
        }

        appendAccountAudit(db, {
          riderId,
          action: `SET_STATUS_${nextStatus.toUpperCase()}`,
          previousStatus: prevStatus,
          newStatus: nextStatus,
          performedBy: String(admin.AdminEmail || admin.AdminID),
          reason,
          ts,
        });
        ctx.logActivity(db, 'ADMIN', String(admin.AdminEmail || admin.AdminID), 'RIDER_ACCOUNT_STATUS', `${riderId}: ${prevStatus} -> ${nextStatus}`);
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(`Rider ${riderId} account updated to ${nextStatus}.`, { RiderID: riderId, Account_Status: nextStatus });
      });
    }

    case 'adminLogoutRiderAllDevices': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const riderId = String(payload.RiderID || '').trim().toUpperCase();
        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) return ctx.err('Rider not found.');

        const ts = ctx.nowDubai();
        revokeAllRiderSessions(
          db,
          riderId,
          String(admin.AdminEmail || admin.AdminID),
          'Admin forced logout from all devices',
          ts
        );
        appendAccountAudit(db, {
          riderId,
          action: 'LOGOUT_ALL_DEVICES',
          performedBy: String(admin.AdminEmail || admin.AdminID),
          reason: String(payload.Reason || 'Admin initiated global sign-out'),
          ts,
        });
        ctx.logActivity(db, 'ADMIN', String(admin.AdminEmail || admin.AdminID), 'RIDER_LOGOUT_ALL', `Revoked all sessions for ${riderId}`);
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(`All active sessions for ${riderId} have been terminated immediately.`, { RiderID: riderId });
      });
    }

    case 'adminForceRiderPasswordReset': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const riderId = String(payload.RiderID || '').trim().toUpperCase();
        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) return ctx.err('Rider not found.');

        const ts = ctx.nowDubai();
        rider.Force_Password_Reset = 'TRUE';
        rider.UpdatedAt = ts;
        revokeAllRiderSessions(
          db,
          riderId,
          String(admin.AdminEmail || admin.AdminID),
          'Admin forced password reset',
          ts
        );

        // Generate single-use 6-digit reset verification code valid for 30 minutes
        const resetCode = String(crypto.randomInt(100000, 999999));
        if (!Array.isArray(db.Password_Reset_Requests)) db.Password_Reset_Requests = [];
        const reqId = ctx.generateId('RST');
        db.Password_Reset_Requests.unshift({
          Reset_ID: reqId,
          Rider_ID: riderId,
          Rider_Name: rider.FullName || '',
          Mobile: rider.Mobile || '',
          Delivery_Channel: 'ADMIN_ASSISTED_CODE',
          Code_Hash: ctx.hashSecret(resetCode),
          Status: 'CODE_ISSUED',
          Attempt_Count: 0,
          Expires_At_Ms: Date.now() + 30 * 60 * 1000,
          Expires_At: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          Created_At: ts,
          Processed_By: String(admin.AdminEmail || admin.AdminID),
          Used_At: '',
          Remarks: 'Admin initiated mandatory password reset',
        });

        appendAccountAudit(db, {
          riderId,
          action: 'FORCE_PASSWORD_RESET',
          performedBy: String(admin.AdminEmail || admin.AdminID),
          reason: String(payload.Reason || 'Admin triggered mandatory password reset'),
          ts,
        });
        ctx.addNotification(
          db,
          riderId,
          'Password / PIN Reset Required',
          'Fleet Admin initiated a password reset on your account. Use the Reset Code from Admin in the Forgot PIN screen.',
          'SECURITY'
        );
        ctx.saveDb(db);
        ctx.triggerSync();

        return ctx.ok(`Password reset forced for ${riderId}. Share this one-time code privately with the rider.`, {
          Reset_ID: reqId,
          Rider_ID: riderId,
          OneTimeResetCode: resetCode,
          ExpiresInMinutes: 30,
        });
      });
    }

    case 'adminApprovePasswordResetRequest': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const resetId = String(payload.Reset_ID || '').trim();
        const reqRow = (db.Password_Reset_Requests || []).find((r: Record<string, any>) => String(r.Reset_ID || '') === resetId);
        if (!reqRow) return ctx.err('Password reset request not found.');
        if (String(reqRow.Used_At || '')) return ctx.err('This reset request was already completed.');

        const decision = String(payload.Decision || 'APPROVE').toUpperCase();
        const ts = ctx.nowDubai();
        if (decision === 'REJECT') {
          reqRow.Status = 'REJECTED';
          reqRow.Processed_By = String(admin.AdminEmail || admin.AdminID);
          reqRow.Remarks = String(payload.Remarks || 'Rejected by Admin');
          appendAccountAudit(db, {
            riderId: String(reqRow.Rider_ID),
            action: 'PASSWORD_RESET_REJECTED',
            performedBy: String(admin.AdminEmail || admin.AdminID),
            reason: reqRow.Remarks,
            ts,
          });
          ctx.saveDb(db);
          ctx.triggerSync();
          return ctx.ok('Password reset request rejected.', { Reset_ID: resetId, Status: 'REJECTED' });
        }

        const resetCode = String(crypto.randomInt(100000, 999999));
        reqRow.Code_Hash = ctx.hashSecret(resetCode);
        reqRow.Status = 'CODE_ISSUED';
        reqRow.Attempt_Count = 0;
        reqRow.Expires_At_Ms = Date.now() + 30 * 60 * 1000;
        reqRow.Expires_At = new Date(reqRow.Expires_At_Ms).toISOString();
        reqRow.Processed_By = String(admin.AdminEmail || admin.AdminID);

        appendAccountAudit(db, {
          riderId: String(reqRow.Rider_ID),
          action: 'PASSWORD_RESET_CODE_ISSUED',
          performedBy: String(admin.AdminEmail || admin.AdminID),
          reason: `Reset ${resetId} approved`,
          ts,
        });
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('One-time reset code issued. Share it securely with the rider.', {
          Reset_ID: resetId,
          Rider_ID: reqRow.Rider_ID,
          OneTimeResetCode: resetCode,
          ExpiresInMinutes: 30,
        });
      });
    }

    case 'riderChangePassword': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { rider } = ctx.requireRider(db, payload.token);
        const currentPin = String(payload.CurrentPIN || payload.currentPassword || '').trim();
        const newPin = String(payload.NewPIN || payload.newPassword || '').trim();
        const confirmPin = String(payload.ConfirmPIN || payload.confirmPassword || '').trim();

        if (!currentPin || !newPin || !confirmPin) {
          return ctx.err('Current PIN/Password, New PIN/Password, and Confirm PIN/Password are required.');
        }
        if (newPin !== confirmPin) {
          return ctx.err('New PIN/Password and confirmation do not match.');
        }
        if (newPin.length < 4 || newPin.length > 32) {
          return ctx.err('New PIN/Password must be between 4 and 32 characters.');
        }
        if (newPin === currentPin) {
          return ctx.err('New PIN/Password must be different from your current one.');
        }
        if (!ctx.verifySecret(currentPin, rider.PINHash)) {
          return ctx.err('Current PIN/Password is incorrect.');
        }

        const ts = ctx.nowDubai();
        rider.PINHash = ctx.hashSecret(newPin);
        rider.Force_Password_Reset = 'FALSE';
        rider.Password_Updated_At = ts;
        rider.UpdatedAt = ts;

        // Revoke all other sessions on other devices immediately
        const rid = String(rider.RiderID).toUpperCase();
        revokeAllRiderSessions(
          db,
          rid,
          rid,
          'Rider changed PIN/Password (other devices logged out)',
          ts,
          String(payload.token)
        );
        appendAccountAudit(db, {
          riderId: rid,
          action: 'RIDER_CHANGED_PASSWORD',
          performedBy: rid,
          reason: 'Self-service password update',
          ts,
        });
        ctx.logActivity(db, 'RIDER', rid, 'CHANGE_PASSWORD', 'Rider changed PIN/Password.');
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Password/PIN updated successfully. Other devices were signed out.', { updatedAt: ts });
      });
    }

    case 'riderRequestPasswordReset': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
        const mobile = String(payload.Mobile || '').trim();
        if (!riderId || !mobile) {
          return ctx.err('Rider ID and registered Mobile number are required.');
        }

        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) {
          return ctx.err('No matching Rider account found for that Rider ID and Mobile number.');
        }
        const acctStatus = normalizeAccountStatus(rider);
        if (acctStatus === 'Suspended' || acctStatus === 'Removed' || acctStatus === 'Inactive') {
          return ctx.err(`Cannot reset password because your account status is ${acctStatus}. Contact FLEDX Admin.`);
        }
        if (!phoneMatches(rider.Mobile, mobile)) {
          return ctx.err('Mobile number does not match our registered record for this Rider ID.');
        }

        if (!Array.isArray(db.Password_Reset_Requests)) db.Password_Reset_Requests = [];
        const fifteenMinAgo = Date.now() - 15 * 60 * 1000;
        const recentCount = db.Password_Reset_Requests.filter(
          (r: Record<string, any>) =>
            String(r.Rider_ID || '').toUpperCase() === riderId &&
            (Number(r.Expires_At_Ms || 0) - 30 * 60 * 1000 > fifteenMinAgo ||
              Date.parse(String(r.Created_At || '').replace(' ', 'T')) > fifteenMinAgo)
        ).length;
        if (recentCount >= 3) {
          return ctx.err('Too many reset requests. Please wait 15 minutes or contact Fleet Admin.');
        }

        const ts = ctx.nowDubai();
        const reqId = ctx.generateId('RST');
        const smsCfg = getFineSmsSettings(db);

        // If a real SMS gateway webhook is configured, dispatch real OTP via SMS
        if (smsCfg.smsEnabled && smsCfg.smsWebhookUrl) {
          const otp = String(crypto.randomInt(100000, 999999));
          try {
            const resp = await fetch(smsCfg.smsWebhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                riderId,
                to: String(rider.Mobile || mobile),
                message: `Your FLEDX Rider password reset OTP is ${otp}. Valid for 10 minutes.`,
                otp,
                expiresMinutes: 10,
              }),
            });
            if (!resp.ok) {
              throw new Error(`SMS gateway HTTP ${resp.status}`);
            }
            db.Password_Reset_Requests.unshift({
              Reset_ID: reqId,
              Rider_ID: riderId,
              Rider_Name: rider.FullName || '',
              Mobile: String(rider.Mobile || mobile),
              Delivery_Channel: 'SMS_OTP',
              Code_Hash: ctx.hashSecret(otp),
              Status: 'OTP_SENT',
              Attempt_Count: 0,
              Expires_At_Ms: Date.now() + 10 * 60 * 1000,
              Expires_At: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
              Created_At: ts,
              Processed_By: 'SMS_GATEWAY',
              Used_At: '',
              Remarks: 'OTP sent to registered mobile via configured SMS gateway',
            });
            appendAccountAudit(db, { riderId, action: 'OTP_REQUEST_SENT', performedBy: riderId, reason: `Reset ${reqId}`, ts });
            ctx.saveDb(db);
            ctx.triggerSync();
            return ctx.ok('OTP sent to your registered mobile number. Enter the 6-digit code within 10 minutes.', {
              Reset_ID: reqId,
              Delivery_Channel: 'SMS_OTP',
              Status: 'OTP_SENT',
              ExpiresInMinutes: 10,
            });
          } catch (smsErr) {
            return ctx.err(
              `SMS OTP delivery failed (${smsErr instanceof Error ? smsErr.message : 'gateway error'}). Contact Admin Operations for manual reset.`
            );
          }
        }

        // Honest fallback: SMS provider is NOT configured, so NEVER fake sending an OTP!
        // Create a verifiable Admin-Assisted Password Reset Request instead.
        db.Password_Reset_Requests.unshift({
          Reset_ID: reqId,
          Rider_ID: riderId,
          Rider_Name: rider.FullName || '',
          Mobile: String(rider.Mobile || mobile),
          Delivery_Channel: 'ADMIN_ASSISTED_CODE',
          Code_Hash: '',
          Status: 'PENDING_ADMIN_APPROVAL',
          Attempt_Count: 0,
          Expires_At_Ms: Date.now() + 60 * 60 * 1000,
          Expires_At: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          Created_At: ts,
          Processed_By: '',
          Used_At: '',
          Remarks: 'SMS provider not configured — queued for FLEDX Admin verification code',
        });
        ctx.addNotification(
          db,
          'ADMIN',
          `Password Reset Request · ${riderId}`,
          `Rider ${rider.FullName || riderId} (${rider.Mobile || mobile}) requested a password reset. Approve in Rider Account Management to issue a 1-time reset code.`,
          'SECURITY'
        );
        appendAccountAudit(db, {
          riderId,
          action: 'PASSWORD_RESET_REQUESTED_ADMIN',
          performedBy: riderId,
          reason: `Reset ${reqId} queued for Admin`,
          ts,
        });
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(
          'SMS OTP gateway is not enabled on this server. Your reset request has been sent to FLEDX Admin Operations — once Admin issues your 6-digit reset code, enter it below.',
          {
            Reset_ID: reqId,
            Delivery_Channel: 'ADMIN_ASSISTED_CODE',
            Status: 'PENDING_ADMIN_APPROVAL',
          }
        );
      });
    }

    case 'riderCompletePasswordReset': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
        const code = String(payload.Code || payload.OTP || '').trim();
        const newPin = String(payload.NewPIN || '').trim();
        const confirmPin = String(payload.ConfirmPIN || '').trim();

        if (!riderId || !code || !newPin || !confirmPin) {
          return ctx.err('Rider ID, Verification Code, New PIN/Password, and Confirm PIN are required.');
        }
        if (newPin !== confirmPin) {
          return ctx.err('New PIN/Password and confirmation do not match.');
        }
        if (newPin.length < 4 || newPin.length > 32) {
          return ctx.err('New PIN/Password must be between 4 and 32 characters.');
        }

        const reqRow = (db.Password_Reset_Requests || []).find(
          (r: Record<string, any>) =>
            String(r.Rider_ID || '').toUpperCase() === riderId &&
            !String(r.Used_At || '') &&
            ['OTP_SENT', 'CODE_ISSUED'].includes(String(r.Status || '').toUpperCase())
        );

        if (!reqRow) {
          return ctx.err('No active issued reset code or OTP was found for this Rider ID. Request or contact Admin first.');
        }
        if (Date.now() > Number(reqRow.Expires_At_Ms || 0)) {
          reqRow.Status = 'EXPIRED';
          ctx.saveDb(db);
          return ctx.err('Verification code has expired. Please request a new reset.');
        }
        const attempts = Number(reqRow.Attempt_Count || 0);
        if (attempts >= 5) {
          reqRow.Status = 'LOCKED_TOO_MANY_ATTEMPTS';
          ctx.saveDb(db);
          return ctx.err('Too many invalid verification attempts. Please request a new reset code.');
        }

        if (!ctx.verifySecret(code, reqRow.Code_Hash)) {
          reqRow.Attempt_Count = attempts + 1;
          ctx.saveDb(db);
          return ctx.err(`Invalid verification code (${5 - reqRow.Attempt_Count} attempt(s) remaining).`);
        }

        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) return ctx.err('Rider account not found.');

        const ts = ctx.nowDubai();
        rider.PINHash = ctx.hashSecret(newPin);
        rider.Force_Password_Reset = 'FALSE';
        rider.Password_Updated_At = ts;
        rider.UpdatedAt = ts;

        reqRow.Used_At = ts;
        reqRow.Status = 'COMPLETED';

        revokeAllRiderSessions(db, riderId, riderId, 'Password reset completed', ts);
        appendAccountAudit(db, {
          riderId,
          action: 'PASSWORD_RESET_COMPLETED',
          performedBy: riderId,
          reason: `Reset ${reqRow.Reset_ID} completed`,
          ts,
        });
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Your password/PIN has been reset and all prior sessions were cleared. Please sign in.', {
          Rider_ID: riderId,
          Reset_ID: reqRow.Reset_ID,
        });
      });
    }

    default:
      return null;
  }
}
