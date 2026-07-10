// ── Referral code ─────────────────────────────────────────────────────────────

/** Encode userId into a short uppercase ref code */
export function encodeRefCode(userId: number): string {
  return userId.toString(36).toUpperCase().padStart(8, "0");
}

/** Decode ref code back to userId (returns null if invalid) */
export function decodeRefCode(code: string): number | null {
  const n = parseInt(code, 36);
  return isNaN(n) || n <= 0 ? null : n;
}

/** Build the full referral link for a user */
export function refLink(botUsername: string, userId: number): string {
  return `https://t.me/${botUsername}?start=ref_${encodeRefCode(userId)}`;
}

// ── Referral store ────────────────────────────────────────────────────────────

// referredBy[userId] = referrerId
const referredBy = new Map<number, number>();

// referralCount[referrerId] = count
const referralCount = new Map<number, number>();

/**
 * Register that `newUserId` was referred by `referrerId`.
 * Returns false if already registered.
 */
export function registerReferral(newUserId: number, referrerId: number): boolean {
  if (referredBy.has(newUserId)) return false; // already registered
  if (newUserId === referrerId) return false;   // can't refer yourself
  referredBy.set(newUserId, referrerId);
  referralCount.set(referrerId, (referralCount.get(referrerId) ?? 0) + 1);
  return true;
}

/** Get number of referrals for a user */
export function getReferralCount(userId: number): number {
  return referralCount.get(userId) ?? 0;
}
