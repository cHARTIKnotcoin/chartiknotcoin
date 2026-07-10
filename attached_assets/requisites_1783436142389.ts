import { InlineKeyboard } from "grammy";

// ── User requisites store ─────────────────────────────────────────────────────

export interface UserRequisites {
  tonWallet?: string;
  card?: string;
  cardCountry?: string;
}

const store = new Map<number, UserRequisites>();

export function getRequisites(userId: number): UserRequisites {
  return store.get(userId) ?? {};
}

export function setTonWallet(userId: number, wallet: string) {
  const r = getRequisites(userId);
  store.set(userId, { ...r, tonWallet: wallet });
}

export function setCard(userId: number, card: string, country: string) {
  const r = getRequisites(userId);
  store.set(userId, { ...r, card, cardCountry: country });
}

// ── Countries with flags + minimum withdrawal info ────────────────────────────

export interface CountryInfo {
  code: string;   // callback key
  label: string;  // button label with flag
  flag: string;   // just the flag emoji
  name: string;   // country name without flag
  currency: string;
  minWithdraw: string;
}

export const COUNTRIES: CountryInfo[] = [
  { code: "ru", label: "🇷🇺 РФ",          flag: "🇷🇺", name: "Россия",      currency: "₽",   minWithdraw: "1 000 ₽" },
  { code: "kz", label: "🇰🇿 Казахстан",    flag: "🇰🇿", name: "Казахстан",  currency: "₸",   minWithdraw: "5 000 ₸" },
  { code: "ua", label: "🇺🇦 Украина",      flag: "🇺🇦", name: "Украина",    currency: "Грн", minWithdraw: "600.0 Грн" },
  { code: "by", label: "🇧🇾 Беларусь",     flag: "🇧🇾", name: "Беларусь",  currency: "BYN", minWithdraw: "30 BYN" },
  { code: "ge", label: "🇬🇪 Грузия",       flag: "🇬🇪", name: "Грузия",     currency: "₾",   minWithdraw: "30 ₾" },
  { code: "md", label: "🇲🇩 Молдова",      flag: "🇲🇩", name: "Молдова",    currency: "MDL", minWithdraw: "200 MDL" },
  { code: "tj", label: "🇹🇯 Таджикистан",  flag: "🇹🇯", name: "Таджикистан",currency: "TJS", minWithdraw: "120 TJS" },
  { code: "tm", label: "🇹🇲 Туркменистан", flag: "🇹🇲", name: "Туркменистан",currency:"TMT",  minWithdraw: "40 TMT" },
  { code: "de", label: "🇩🇪 Германия",     flag: "🇩🇪", name: "Германия",   currency: "€",   minWithdraw: "10 €" },
  { code: "fr", label: "🇫🇷 Франция",      flag: "🇫🇷", name: "Франция",    currency: "€",   minWithdraw: "10 €" },
  { code: "it", label: "🇮🇹 Италия",       flag: "🇮🇹", name: "Италия",     currency: "€",   minWithdraw: "10 €" },
  { code: "es", label: "🇪🇸 Испания",      flag: "🇪🇸", name: "Испания",    currency: "€",   minWithdraw: "10 €" },
  { code: "nl", label: "🇳🇱 Нидерланды",   flag: "🇳🇱", name: "Нидерланды", currency: "€",  minWithdraw: "10 €" },
  { code: "be", label: "🇧🇪 Бельгия",      flag: "🇧🇪", name: "Бельгия",    currency: "€",   minWithdraw: "10 €" },
  { code: "at", label: "🇦🇹 Австрия",      flag: "🇦🇹", name: "Австрия",    currency: "€",   minWithdraw: "10 €" },
  { code: "pt", label: "🇵🇹 Португалия",   flag: "🇵🇹", name: "Португалия", currency: "€",  minWithdraw: "10 €" },
  { code: "fi", label: "🇫🇮 Финляндия",    flag: "🇫🇮", name: "Финляндия",  currency: "€",   minWithdraw: "10 €" },
  { code: "ie", label: "🇮🇪 Ирландия",     flag: "🇮🇪", name: "Ирландия",   currency: "€",   minWithdraw: "10 €" },
  { code: "gr", label: "🇬🇷 Греция",       flag: "🇬🇷", name: "Греция",     currency: "€",   minWithdraw: "10 €" },
  { code: "sk", label: "🇸🇰 Словакия",     flag: "🇸🇰", name: "Словакия",   currency: "€",   minWithdraw: "10 €" },
  { code: "si", label: "🇸🇮 Словения",     flag: "🇸🇮", name: "Словения",   currency: "€",   minWithdraw: "10 €" },
  { code: "ee", label: "🇪🇪 Эстония",      flag: "🇪🇪", name: "Эстония",    currency: "€",   minWithdraw: "10 €" },
  { code: "lv", label: "🇱🇻 Латвия",       flag: "🇱🇻", name: "Латвия",     currency: "€",   minWithdraw: "10 €" },
  { code: "lt", label: "🇱🇹 Литва",        flag: "🇱🇹", name: "Литва",      currency: "€",   minWithdraw: "10 €" },
  { code: "cy", label: "🇨🇾 Кипр",         flag: "🇨🇾", name: "Кипр",       currency: "€",   minWithdraw: "10 €" },
  { code: "mt", label: "🇲🇹 Мальта",       flag: "🇲🇹", name: "Мальта",     currency: "€",   minWithdraw: "10 €" },
  { code: "lu", label: "🇱🇺 Люксембург",   flag: "🇱🇺", name: "Люксембург", currency: "€",   minWithdraw: "10 €" },
  { code: "us", label: "🇺🇸 США",          flag: "🇺🇸", name: "США",        currency: "$",   minWithdraw: "10 $" },
];

export function getCountry(code: string): CountryInfo | undefined {
  return COUNTRIES.find((c) => c.code === code);
}

// ── Keyboards ─────────────────────────────────────────────────────────────────

export function reqMenuKeyboard() {
  return new InlineKeyboard()
    .text("🟠 Добавить/изменить TON-Кошелек", "req:ton").row()
    .text("💠 Добавить карту / номер телефона", "req:card").row()
    .text("🟢 Вернуться в меню", "menu:back");
}

export function countryKeyboard() {
  const kb = new InlineKeyboard();
  // Pair countries in 2 columns
  const pairs = COUNTRIES.slice(0, -3); // all except last 3
  for (let i = 0; i < pairs.length; i += 2) {
    const left = pairs[i]!;
    const right = pairs[i + 1];
    if (right) {
      kb.text(left.label, `req:country:${left.code}`).text(right.label, `req:country:${right.code}`).row();
    } else {
      kb.text(left.label, `req:country:${left.code}`).row();
    }
  }
  // Last 3 on their own rows
  for (const c of COUNTRIES.slice(-3)) {
    kb.text(c.label, `req:country:${c.code}`).row();
  }
  kb.text("🎰 Вернуться в меню", "menu:back");
  return kb;
}

export function backToMenuKeyboard() {
  return new InlineKeyboard().text("🎰 Вернуться в меню", "menu:back");
}
