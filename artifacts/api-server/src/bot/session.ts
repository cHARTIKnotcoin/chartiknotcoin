import type { Lang } from "./i18n";
import type { DealRole, PayMethod } from "./deals";

export type AwaitingInput =
  | "appeal_suggestion"
  | "appeal_complaint"
  | "admin_manage"
  | "admin_support"
  | "admin_stats"
  | "admin_channels"
  | "admin_give_deals"
  | "admin_poster"
  | "topup_balance"
  | "req_ton"
  | "req_card"
  | "deal_amount"
  | "deal_description"
  | null;

export interface DealDraft {
  role: DealRole;
  method: PayMethod;
  amount?: string;
}

export interface UserSession {
  lang: Lang;
  accepted: boolean;
  awaiting: AwaitingInput;
  reqCountry?: string;
  dealDraft?: DealDraft;
}

const sessions = new Map<number, UserSession>();

export function getSession(userId: number): UserSession {
  return sessions.get(userId) ?? { lang: "en", accepted: false, awaiting: null };
}

export function setSession(userId: number, data: Partial<UserSession>) {
  const current = getSession(userId);
  sessions.set(userId, { ...current, ...data });
}
