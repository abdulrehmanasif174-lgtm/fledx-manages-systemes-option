import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { auth } from './firebaseClient.ts';

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive');

let isSigningIn = false;
// Strictly in-memory OAuth token & metadata cache (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;
let cachedIdToken: string | null = null;
let cachedTokenExpiresAt = 0;
let cachedUserEmail = '';

export function clearExpiredGoogleToken(): void {
  cachedAccessToken = null;
  cachedIdToken = null;
  cachedTokenExpiresAt = 0;
}

export function getGoogleUserEmail(): string {
  return auth.currentUser?.email || cachedUserEmail || '';
}

export function getRemainingGoogleTokenMinutes(): number {
  if (!cachedAccessToken || !cachedTokenExpiresAt) return 0;
  return Math.max(0, Math.floor((cachedTokenExpiresAt - Date.now()) / 60000));
}

export function isGoogleTokenValid(): boolean {
  const token = getGoogleAccessToken();
  return Boolean(token && cachedTokenExpiresAt && Date.now() < cachedTokenExpiresAt);
}

export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (user.email) cachedUserEmail = user.email;
      const valid = isGoogleTokenValid();
      const token = valid ? getGoogleAccessToken() : null;
      if (token) {
        if (onAuthSuccess) onAuthSuccess(user, token);
      } else if (!isSigningIn) {
        clearExpiredGoogleToken();
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      clearExpiredGoogleToken();
      cachedUserEmail = '';
      if (!isSigningIn && onAuthFailure) onAuthFailure();
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  const res = await googleSignInForAdmin();
  return { user: res.user, accessToken: res.accessToken };
}

export async function googleSignInForAdmin(): Promise<{ user: User; accessToken: string; idToken: string }> {
  try {
    isSigningIn = true;
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Workspace access token.');
    }
    cachedAccessToken = credential.accessToken;
    cachedIdToken = credential.idToken || '';
    // Google browser OAuth access tokens expire after ~60 minutes
    cachedTokenExpiresAt = Date.now() + 55 * 60 * 1000;
    cachedUserEmail = result.user.email || '';
    return { user: result.user, accessToken: cachedAccessToken, idToken: cachedIdToken };
  } finally {
    isSigningIn = false;
  }
}

export function getGoogleAccessToken(): string | null {
  if (cachedAccessToken && cachedTokenExpiresAt && Date.now() >= cachedTokenExpiresAt) {
    clearExpiredGoogleToken();
    return null;
  }
  return cachedAccessToken;
}

export function getGoogleIdToken(): string | null {
  if (cachedIdToken && cachedTokenExpiresAt && Date.now() >= cachedTokenExpiresAt) {
    clearExpiredGoogleToken();
    return null;
  }
  return cachedIdToken;
}

export async function googleSignOut(): Promise<void> {
  await auth.signOut();
  clearExpiredGoogleToken();
  cachedUserEmail = '';
}
