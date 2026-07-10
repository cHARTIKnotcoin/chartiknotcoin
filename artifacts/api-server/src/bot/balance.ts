export type Currency = "TON" | "RUB" | "UAH" | "Stars" | string;

export interface BalanceEntry {
  currency: Currency;
  amount: number;
}

const balances = new Map<number, Map<string, number>>();

export function getBalances(userId: number): BalanceEntry[] {
  const userMap = balances.get(userId);
  if (!userMap) return [];
  return Array.from(userMap.entries())
    .filter(([, amount]) => amount > 0)
    .map(([currency, amount]) => ({ currency, amount }));
}

export function getBalance(userId: number, currency: string): number {
  return balances.get(userId)?.get(currency.toUpperCase()) ?? 0;
}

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

export function formatBalances(entries: BalanceEntry[]): string {
  if (entries.length === 0) return "■ 0.00 (Пусто)";
  return entries.map((e) => `■ ${e.amount} ${e.currency}`).join("\n");
}

/** Always shows all 4 currencies, even if zero. */
export function formatAllBalances(userId: number): string {
  const grn   = balances.get(userId)?.get("UAH")   ?? balances.get(userId)?.get("GRN") ?? 0; // GRN kept for backward compat
  const rub   = balances.get(userId)?.get("RUB")   ?? 0;
  const ton   = balances.get(userId)?.get("TON")   ?? 0;
  const stars = balances.get(userId)?.get("STARS") ?? balances.get(userId)?.get("Stars") ?? 0;

  const fmt = (n: number, decimals: number) =>
    n === 0 ? "0.00" : n.toFixed(decimals).replace(/\.?0+$/, (s) => (s === "." ? ".00" : s.includes(".") ? s : s));

  return (
    `■ ${fmt(grn, 2)} ГРН\n` +
    `■ ${fmt(rub, 2)} РУБ\n` +
    `■ ${ton === 0 ? "0.000000" : ton.toFixed(6)} TON\n` +
    `■ ${stars === 0 ? "0" : stars} Звёзды`
  );
}
