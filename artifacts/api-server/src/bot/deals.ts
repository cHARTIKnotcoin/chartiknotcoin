// ── Deal types ────────────────────────────────────────────────────────────────

export type DealStatus =
  | "new"
  | "buyer_joined"
  | "payment_pending"
  | "paid"
  | "completed"
  | "disputed"
  | "cancelled";

export type DealRole   = "seller" | "buyer";
export type PayMethod  = "ton" | "card_rub" | "card_uah" | "stars";

export interface Deal {
  id: string;
  sellerId: number;
  sellerUsername: string;
  buyerId?: number;
  buyerUsername?: string;
  role: DealRole;
  method: PayMethod;
  amount: string;
  currency: string;
  description: string;
  status: DealStatus;
  createdAt: Date;
  paidAt?: Date;
  completedAt?: Date;
}

// ── In-memory store ───────────────────────────────────────────────────────────

const deals = new Map<string, Deal>();

function genId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < 10; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return deals.has(id) ? genId() : id;
}

export function createDeal(data: Omit<Deal, "id" | "createdAt" | "status">): Deal {
  const id = genId();
  const deal: Deal = { ...data, id, status: "new", createdAt: new Date() };
  deals.set(id, deal);
  return deal;
}

export function getDeal(id: string): Deal | undefined {
  return deals.get(id);
}

export function updateDeal(id: string, patch: Partial<Deal>): Deal | undefined {
  const deal = deals.get(id);
  if (!deal) return;
  const updated = { ...deal, ...patch };
  deals.set(id, updated);
  return updated;
}

export function getAllDeals(): Deal[] {
  return [...deals.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getDealsByStatus(status: DealStatus): Deal[] {
  return getAllDeals().filter((d) => d.status === status);
}

export function getDealsByUser(userId: number): Deal[] {
  return getAllDeals().filter(
    (d) => d.sellerId === userId || d.buyerId === userId,
  );
}

export function grantCompletedDeals(userId: number, username: string, count: number): void {
  for (let i = 0; i < count; i++) {
    const id = genId();
    const now = new Date();
    deals.set(id, {
      id,
      sellerId: userId,
      sellerUsername: username,
      role: "seller",
      method: "ton",
      amount: "0",
      currency: "TON",
      description: "—",
      status: "completed",
      createdAt: now,
      completedAt: now,
    });
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function statusEmoji(status: DealStatus): string {
  const map: Record<DealStatus, string> = {
    new: "🆕", buyer_joined: "👤", payment_pending: "⏳",
    paid: "💰", completed: "✅", disputed: "⚠️", cancelled: "❌",
  };
  return map[status];
}

export function statusLabel(status: DealStatus): string {
  const map: Record<DealStatus, string> = {
    new: "Новая", buyer_joined: "Покупатель подключился",
    payment_pending: "Ожидает проверки", paid: "Оплачена",
    completed: "Завершена", disputed: "Спор", cancelled: "Отменена",
  };
  return map[status];
}

export function currencyLabel(method: PayMethod): string {
  if (method === "ton")      return "TON";
  if (method === "card_rub") return "RUB";
  if (method === "card_uah") return "UAH";
  return "Stars";
}

export function methodLabel(method: PayMethod): string {
  if (method === "ton")      return "TON-кошелек";
  if (method === "card_rub") return "Карта / СБП (RUB)";
  if (method === "card_uah") return "Карта (UAH)";
  return "Звезды";
}
