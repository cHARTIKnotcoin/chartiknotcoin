export interface ExchangeStats {
  volume: string;
  transactions: string;
  successful: string;
  rating: string;
  online: string;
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

export const STAT_KEYS: { key: keyof ExchangeStats; label: string }[] = [
  { key: "volume",       label: "Объём торгов" },
  { key: "transactions", label: "Транзакций" },
  { key: "successful",   label: "Успешных" },
  { key: "rating",       label: "Рейтинг" },
  { key: "online",       label: "Онлайн сейчас" },
];
