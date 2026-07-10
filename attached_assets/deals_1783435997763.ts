// ── Deal types ────────────────────────────────────────────────────────────────

export type DealStatus =
  | "new"            // created, waiting for buyer
  | "buyer_joined"   // buyer opened link
  | "payment_pending"// buyer clicked "confirm payment"
  | "paid"           // admin marked as paid
  | "completed"      // deal closed
  | "disputed"       // dispute opened
  | "cancelled";     // cancelled

export type DealRole   = "seller" | "buyer";
export type PayMethod  = "ton" | "card" | "stars";

export interface Deal {
  id: string;
  // Creator (seller who made the deal)
  sellerId: number;
  sellerUsername: string;
  // Buyer (joins via link)
  buyerId?: number;
  buyerUsername?: string;
  // Deal details
  role: DealRole;        // role of the CREATOR
  method: PayMethod;
  amount: string;        // raw string e.g. "100.5"
  currency: string;      // "TON" | "Card/СБП" | "Stars"
  description: string;
  status: DealStatus;
  createdAt: Date;
  paidAt?: Date;
  completedAt?: Date;
}

// ── In-memory store ───────────────────────────────────────────────────────────

const deals = new Map<string, Deal>();

/** Generate a random 10-char alphanumeric deal ID */
function genId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < 10; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return deals.has(id) ? genId() : id; // retry on collision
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

/** Inject N fake completed deals for a user (admin tool) */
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
  return method === "ton" ? "TON" : method === "card" ? "Card/СБП" : "Stars";
}

export function methodLabel(method: PayMethod): string {
  return method === "ton" ? "TON-кошелек" : method === "card" ? "Карта / СБП" : "Звезды";
}
