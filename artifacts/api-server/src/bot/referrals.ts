export function encodeRefCode(userId: number): string {
  return userId.toString(36).toUpperCase().padStart(8, "0");
}

export function decodeRefCode(code: string): number | null {
  const n = parseInt(code, 36);
  return isNaN(n) || n <= 0 ? null : n;
}

export function refLink(botUsername: string, userId: number): string {
  return `https://t.me/${botUsername}?start=ref_${encodeRefCode(userId)}`;
}

const referredBy = new Map<number, number>();
const referralCount = new Map<number, number>();

export function registerReferral(newUserId: number, referrerId: number): boolean {
  if (referredBy.has(newUserId)) return false;
  if (newUserId === referrerId) return false;
  referredBy.set(newUserId, referrerId);
  referralCount.set(referrerId, (referralCount.get(referrerId) ?? 0) + 1);
  return true;
}

export function getReferralCount(userId: number): number {
  return referralCount.get(userId) ?? 0;
}
