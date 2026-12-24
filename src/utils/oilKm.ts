export const DEFAULT_OIL_INTERVAL_LIMIT_KM = 1500;

export function resolveOilIntervalLimitKm(raw: unknown): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : DEFAULT_OIL_INTERVAL_LIMIT_KM;
}

export function computeNextOilChangeKm(
  baseKm: unknown,
  intervalLimitKm: unknown = DEFAULT_OIL_INTERVAL_LIMIT_KM
): number {
  const limit = resolveOilIntervalLimitKm(intervalLimitKm);
  const km = Number(baseKm);
  const safeKm = Number.isFinite(km) && km >= 0 ? km : 0;
  return safeKm + limit;
}

export function resolveDisplayedNextOilKm(record: Record<string, unknown>): number {
  const limit = resolveOilIntervalLimitKm(record.Oil_Interval_Limit_KM ?? DEFAULT_OIL_INTERVAL_LIMIT_KM);
  const explicit = record.Next_Oil_Change_KM ?? record.NextServiceKM;
  if (explicit !== undefined && explicit !== null && explicit !== '' && Number.isFinite(Number(explicit))) {
    const num = Number(explicit);
    if (num > 0) return num;
  }
  const actualRaw = record.Actual_Service_KM;
  const submittedRaw = record.Submitted_Current_KM ?? record.SubmittedKM ?? 0;
  const baseKm =
    actualRaw !== undefined && actualRaw !== null && actualRaw !== '' && Number(actualRaw) > 0
      ? Number(actualRaw)
      : Number(submittedRaw);
  return computeNextOilChangeKm(baseKm, limit);
}

export function buildRiderLowKmErrorMessage(): string {
  return 'Current KM appears lower than the last verified service reading. Please check your odometer and try again.';
}

export function stripOldKmForRiderRules<T extends Record<string, unknown>>(rules: T): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...rules };
  delete copy.lastApprovedKm;
  delete copy.lastApprovedDate;
  delete copy.baselineSource;
  delete copy.baselineNotes;
  return copy;
}
