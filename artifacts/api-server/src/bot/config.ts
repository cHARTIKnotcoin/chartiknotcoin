import { cfg, persist } from "./persist";

// Owner usernames (without @). They get owner-level access automatically on first interaction.
export const OWNER_USERNAMES = ["ShadowChartik", "ItsRealChartik"];

// Resolved owner/admin chat IDs — populated at runtime when they interact with the bot.
const ownerIds = new Set<number>();
const adminIds = new Set<number>();

export function registerOwner(userId: number) {
  ownerIds.add(userId);
  adminIds.add(userId);
}

export function isOwner(userId: number) {
  return ownerIds.has(userId);
}

export function isAdmin(userId: number) {
  return adminIds.has(userId);
}

export function addAdmin(userId: number) {
  adminIds.add(userId);
}

export function removeAdmin(userId: number) {
  if (ownerIds.has(userId)) return false;
  adminIds.delete(userId);
  return true;
}

export function getAdminIds(): number[] {
  return [...adminIds];
}

export function getOwnerIds(): number[] {
  return [...ownerIds];
}

// ── Support account ───────────────────────────────────────────────────────────

let supportUsername = cfg.supportUsername ?? "NotcoinXGram";

export function getSupportUsername(): string {
  return supportUsername;
}

export function setSupportUsername(username: string) {
  supportUsername = username.replace(/^@/, "");
  persist({ supportUsername });
}

// ── Configurable channels ─────────────────────────────────────────────────────

let dealsChannel = cfg.dealsChannel ?? "NotcoinXDeal";
let mainChannel  = cfg.mainChannel  ?? "Notcoin";

export function getDealsChannel(): string { return dealsChannel; }
export function getMainChannel(): string { return mainChannel; }

export function setDealsChannel(ch: string) {
  dealsChannel = ch.replace(/^@/, "");
  persist({ dealsChannel });
}
export function setMainChannel(ch: string) {
  mainChannel = ch.replace(/^@/, "");
  persist({ mainChannel });
}
