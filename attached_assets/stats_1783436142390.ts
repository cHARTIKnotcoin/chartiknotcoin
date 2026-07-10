// ── Exchange statistics — editable from admin panel ───────────────────────────

export interface ExchangeStats {
  volume: string;      // e.g. "$1 072 360"
  transactions: string; // e.g. "100 870"
  successful: string;   // e.g. "97 728"
  rating: string;      // e.g. "4.9 / 5.0"
  online: string;      // e.g. "623"
}

let stats: ExchangeStats = {
  volume: "$1 072 360",
  transactions: "100 870",
  successful: "97 728",
  rating: "4.9 / 5.0",
  online: "623",
};

export function getStats(): ExchangeStats {
  return { ...stats };
}

export function setStats(patch: Partial<ExchangeStats>) {
  stats = { ...stats, ...patch };
}

// Keys a user can edit and their display label
export const STAT_KEYS: { key: keyof ExchangeStats; label: string }[] = [
  { key: "volume",       label: "Объём торгов" },
  { key: "transactions", label: "Транзакций" },
  { key: "successful",   label: "Успешных" },
  { key: "rating",       label: "Рейтинг" },
  { key: "online",       label: "Онлайн сейчас" },
];
