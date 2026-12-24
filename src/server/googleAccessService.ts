import {
  CENTRAL_DRIVE_ROOT_NAME,
  CENTRAL_DRIVE_SUBFOLDERS,
  mapRoleToGooglePermissionRole,
  normalizeGmail,
  type AdminRole,
  type SharingStatus,
} from '../utils/adminAccess.ts';

export interface VerifiedGoogleIdentity {
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string;
  uid: string;
  aud: string;
}

export async function verifyGoogleIdTokenServer(idToken: string): Promise<{ ok: boolean; identity?: VerifiedGoogleIdentity; error?: string }> {
  const token = String(idToken || '').trim();
  if (!token) {
    return { ok: false, error: 'Missing Google ID token.' };
  }

  try {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`);
    if (!res.ok) {
      return { ok: false, error: 'Google rejected the authentication token. Please sign in again.' };
    }
    const data = (await res.json()) as Record<string, any>;
    const iss = String(data.iss || '');
    if (iss !== 'https://accounts.google.com' && iss !== 'accounts.google.com') {
      return { ok: false, error: 'Invalid Google token issuer.' };
    }
    const expSec = Number(data.exp || 0);
    if (!expSec || expSec * 1000 <= Date.now()) {
      return { ok: false, error: 'Google sign-in token has expired. Please sign in again.' };
    }
    const emailVerified = String(data.email_verified || '').toLowerCase() === 'true';
    const email = normalizeGmail(data.email);
    if (!email || !emailVerified) {
      return { ok: false, error: 'A verified Google Gmail account is required.' };
    }
    const expectedClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    const aud = String(data.aud || '').trim();
    if (expectedClientId && aud !== expectedClientId) {
      return { ok: false, error: 'Google token audience does not match this FLEDX application.' };
    }
    return {
      ok: true,
      identity: {
        email,
        emailVerified,
        name: String(data.name || email.split('@')[0]),
        picture: String(data.picture || ''),
        uid: String(data.sub || ''),
        aud,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach Google token verification service.',
    };
  }
}

export async function verifyGoogleAccessTokenEmail(accessToken: string): Promise<{ ok: boolean; email?: string; error?: string }> {
  const token = String(accessToken || '').trim();
  if (!token) return { ok: false, error: 'Missing Google access token.' };
  try {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`);
    if (!res.ok) return { ok: false, error: 'Google access token is invalid or expired.' };
    const data = (await res.json()) as Record<string, any>;
    const email = normalizeGmail(data.email);
    const emailVerified = String(data.email_verified || 'true').toLowerCase() === 'true';
    if (!email || !emailVerified) return { ok: false, error: 'Verified Gmail not found on access token.' };
    return { ok: true, email };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to verify Google access token.' };
  }
}

async function driveApiJson(url: string, accessToken: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: any; error?: string }> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
    const text = await res.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }
    if (!res.ok) {
      const apiMsg = data?.error?.message || data?.error || `Google Drive API HTTP ${res.status}`;
      return { ok: false, status: res.status, data, error: String(apiMsg) };
    }
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: {}, error: err instanceof Error ? err.message : 'Google Drive API network error.' };
  }
}

async function findFolderByName(accessToken: string, name: string, parentId?: string): Promise<string | null> {
  const escaped = name.replace(/'/g, "\\'");
  const parentFilter = parentId ? ` and '${parentId}' in parents` : '';
  const q = `mimeType='application/vnd.google-apps.folder' and name='${escaped}' and trashed=false${parentFilter}`;
  const res = await driveApiJson(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5&supportsAllDrives=true&includeItemsFromAllDrives=true`,
    accessToken
  );
  if (!res.ok) return null;
  const first = Array.isArray(res.data?.files) ? res.data.files[0] : null;
  return first?.id ? String(first.id) : null;
}

async function createDriveFolder(accessToken: string, name: string, parentId?: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  const body: Record<string, any> = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) body.parents = [parentId];
  const res = await driveApiJson(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink&supportsAllDrives=true',
    accessToken,
    { method: 'POST', body: JSON.stringify(body) }
  );
  if (!res.ok || !res.data?.id) return { ok: false, error: res.error || `Failed to create folder "${name}"` };
  return { ok: true, id: String(res.data.id) };
}

export async function ensureCentralDriveStructure(
  accessToken: string,
  existingRootId?: string
): Promise<{
  ok: boolean;
  rootFolderId?: string;
  rootFolderUrl?: string;
  subfolders?: Record<string, string>;
  error?: string;
}> {
  if (!accessToken) {
    return { ok: false, error: 'Google Drive sign-in is required to configure the central folder.' };
  }

  let rootId = String(existingRootId || '').trim();
  if (rootId) {
    const check = await driveApiJson(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(rootId)}?fields=id,name,trashed&supportsAllDrives=true`,
      accessToken
    );
    if (!check.ok || check.data?.trashed) {
      rootId = '';
    }
  }
  if (!rootId) {
    rootId = (await findFolderByName(accessToken, CENTRAL_DRIVE_ROOT_NAME)) || '';
  }
  if (!rootId) {
    const created = await createDriveFolder(accessToken, CENTRAL_DRIVE_ROOT_NAME);
    if (!created.ok || !created.id) return { ok: false, error: created.error || 'Could not create central FLEDX Drive folder.' };
    rootId = created.id;
  }

  const subfolders: Record<string, string> = {};
  for (const name of CENTRAL_DRIVE_SUBFOLDERS) {
    const found = await findFolderByName(accessToken, name, rootId);
    if (found) {
      subfolders[name] = found;
    } else {
      const created = await createDriveFolder(accessToken, name, rootId);
      if (!created.ok || !created.id) {
        return { ok: false, rootFolderId: rootId, subfolders, error: created.error || `Failed to create subfolder "${name}".` };
      }
      subfolders[name] = created.id;
    }
  }

  return {
    ok: true,
    rootFolderId: rootId,
    rootFolderUrl: `https://drive.google.com/drive/folders/${rootId}`,
    subfolders,
  };
}

export interface ResourceShareResult {
  status: SharingStatus;
  permissionId: string;
  error: string;
}

export async function shareDriveFileWithGmail(
  accessToken: string,
  fileId: string,
  targetEmail: string,
  role: AdminRole
): Promise<ResourceShareResult> {
  const email = normalizeGmail(targetEmail);
  const fid = String(fileId || '').trim();
  if (!fid) return { status: 'NOT_SHARED', permissionId: '', error: 'Central resource ID is not configured yet.' };
  if (!accessToken) return { status: 'SHARING_PENDING', permissionId: '', error: 'Connect your Super Admin Google account to apply real sharing permissions.' };

  const googleRole = mapRoleToGooglePermissionRole(role);

  // Check if user already has a permission so we update instead of duplicating
  const existingRes = await driveApiJson(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fid)}/permissions?fields=permissions(id,emailAddress,role,type)&supportsAllDrives=true`,
    accessToken
  );
  if (existingRes.ok && Array.isArray(existingRes.data?.permissions)) {
    const match = existingRes.data.permissions.find(
      (p: any) => normalizeGmail(p.emailAddress) === email
    );
    if (match?.id) {
      if (match.role === 'owner') {
        return { status: 'SHARED_SUCCESSFULLY', permissionId: String(match.id), error: '' };
      }
      if (match.role === googleRole) {
        return { status: 'SHARED_SUCCESSFULLY', permissionId: String(match.id), error: '' };
      }
      const patchRes = await driveApiJson(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fid)}/permissions/${encodeURIComponent(match.id)}?supportsAllDrives=true`,
        accessToken,
        { method: 'PATCH', body: JSON.stringify({ role: googleRole }) }
      );
      if (patchRes.ok) {
        return { status: 'SHARED_SUCCESSFULLY', permissionId: String(match.id), error: '' };
      }
      return { status: 'SHARING_FAILED', permissionId: String(match.id), error: patchRes.error || 'Failed to update existing permission.' };
    }
  }

  const createRes = await driveApiJson(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fid)}/permissions?sendNotificationEmail=true&fields=id,role,emailAddress&supportsAllDrives=true`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        type: 'user',
        role: googleRole,
        emailAddress: email,
      }),
    }
  );
  if (!createRes.ok || !createRes.data?.id) {
    return {
      status: 'SHARING_FAILED',
      permissionId: '',
      error: createRes.error || 'Google Drive API declined the sharing request.',
    };
  }
  return {
    status: 'SHARED_SUCCESSFULLY',
    permissionId: String(createRes.data.id),
    error: '',
  };
}

export async function revokeDriveFileAccessForGmail(
  accessToken: string,
  fileId: string,
  targetEmail: string,
  knownPermissionId?: string
): Promise<ResourceShareResult> {
  const email = normalizeGmail(targetEmail);
  const fid = String(fileId || '').trim();
  if (!fid) return { status: 'ACCESS_REVOKED', permissionId: '', error: '' };
  if (!accessToken) {
    return {
      status: 'SHARING_FAILED',
      permissionId: String(knownPermissionId || ''),
      error: 'Connect your Super Admin Google account to revoke permissions directly in Google Drive/Sheets.',
    };
  }

  let permId = String(knownPermissionId || '').trim();
  const listRes = await driveApiJson(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fid)}/permissions?fields=permissions(id,emailAddress,role)&supportsAllDrives=true`,
    accessToken
  );
  if (listRes.ok && Array.isArray(listRes.data?.permissions)) {
    const match = listRes.data.permissions.find(
      (p: any) => (permId && p.id === permId) || normalizeGmail(p.emailAddress) === email
    );
    if (!match) {
      return { status: 'ACCESS_REVOKED', permissionId: '', error: '' };
    }
    if (match.role === 'owner') {
      return { status: 'SHARING_FAILED', permissionId: String(match.id), error: 'Cannot revoke access from the Google Drive file owner.' };
    }
    permId = String(match.id);
  }
  if (!permId) {
    return { status: 'ACCESS_REVOKED', permissionId: '', error: '' };
  }

  const delRes = await driveApiJson(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fid)}/permissions/${encodeURIComponent(permId)}?supportsAllDrives=true`,
    accessToken,
    { method: 'DELETE' }
  );
  if (!delRes.ok && delRes.status !== 404) {
    return {
      status: 'SHARING_FAILED',
      permissionId: permId,
      error: delRes.error || 'Failed to revoke permission via Google Drive API.',
    };
  }
  return { status: 'ACCESS_REVOKED', permissionId: '', error: '' };
}
