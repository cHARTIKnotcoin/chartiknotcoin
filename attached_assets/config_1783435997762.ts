// Owner usernames (without @). They get owner-level access automatically on first interaction.
export const OWNER_USERNAMES = ["ShadowChartik", "ItsRealChartik"];

// Resolved owner/admin chat IDs — populated at runtime when they interact with the bot.
// IDs are registered dynamically via registerOwner(); no pre-seeded values to avoid stale mismatches.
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
  // Cannot remove owners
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

let supportUsername = "NotcoinXGram"; // default, overridable from admin panel

export function getSupportUsername(): string {
  return supportUsername;
}

export function setSupportUsername(username: string) {
  // Strip leading @ if present
  supportUsername = username.replace(/^@/, "");
}

// ── Configurable channels ─────────────────────────────────────────────────────

let dealsChannel = "NotcoinXDeal"; // channel for successful deals
let mainChannel = "Notcoin";       // main community channel

export function getDealsChannel(): string { return dealsChannel; }
export function getMainChannel(): string { return mainChannel; }

export function setDealsChannel(ch: string) { dealsChannel = ch.replace(/^@/, ""); }
export function setMainChannel(ch: string)  { mainChannel  = ch.replace(/^@/, ""); }
