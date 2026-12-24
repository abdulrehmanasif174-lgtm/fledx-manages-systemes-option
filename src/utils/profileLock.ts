export function normalizeProfileLockFlag(value: unknown): 'TRUE' | 'FALSE' {
  if (value === true) return 'TRUE';
  return String(value ?? '').trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
}

export function isRiderProfileLocked(rider: Record<string, unknown> | null | undefined): boolean {
  if (!rider) return false;
  return normalizeProfileLockFlag(rider.ProfileLocked) === 'TRUE';
}

export function getProfileLockBlockMessage(kind: 'profile' | 'photo' = 'profile'): string {
  if (kind === 'photo') {
    return 'Profile photo cannot be edited because your profile is locked. Please contact Admin for any further changes.';
  }
  return 'Your profile is locked after your one-time update. Please contact Admin for any further changes.';
}
