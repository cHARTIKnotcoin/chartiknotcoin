// In-memory balance store: userId → currency → amount

export type Currency = "TON" | "RUB" | "USD" | "EUR" | "USDT" | "Stars" | string;

export interface BalanceEntry {
  currency: Currency;
  amount: number;
}

const balances = new Map<number, Map<string, number>>();

/** Return all non-zero balances for a user */
export function getBalances(userId: number): BalanceEntry[] {
  const userMap = balances.get(userId);
  if (!userMap) return [];
  return Array.from(userMap.entries())
    .filter(([, amount]) => amount > 0)
    .map(([currency, amount]) => ({ currency, amount }));
}

/** Return amount for a specific currency (0 if none) */
export function getBalance(userId: number, currency: string): number {
  return balances.get(userId)?.get(currency.toUpperCase()) ?? 0;
}

/** Add (positive) or subtract (negative) amount; throws if result goes negative */
export function creditBalance(userId: number, currency: string, amount: number): number {
  const key = currency.toUpperCase();
  if (!balances.has(userId)) balances.set(userId, new Map());
  const userMap = balances.get(userId)!;
  const current = userMap.get(key) ?? 0;
  const next = +(current + amount).toFixed(8);
  if (next < 0) throw new Error(`Insufficient balance: ${current} ${key}`);
  userMap.set(key, next);
  return next;
}

/** Format balance list for display */
export function formatBalances(entries: BalanceEntry[]): string {
  if (entries.length === 0) return "💲 0.00 (Пусто)";
  return entries.map((e) => `💲 ${e.amount} ${e.currency}`).join("\n");
}
