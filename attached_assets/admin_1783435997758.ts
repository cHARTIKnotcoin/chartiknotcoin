import { InlineKeyboard } from "grammy";
import { isOwner, isAdmin, addAdmin, removeAdmin, getAdminIds, getSupportUsername, getDealsChannel, getMainChannel } from "./config";
import { getAllDeals, getDealsByStatus, statusEmoji, statusLabel, updateDeal } from "./deals";
import { getStats, STAT_KEYS } from "./stats";

export { isAdmin, isOwner };

// ── Admin panel text ──────────────────────────────────────────────────────────

export function adminMenuText(): string {
  const all = getAllDeals();
  const newDeals      = getDealsByStatus("new").length;
  const pendingDeals  = getDealsByStatus("payment_pending").length;
  const paidDeals     = getDealsByStatus("paid").length;
  const completed     = getDealsByStatus("completed").length;
  const disputed      = getDealsByStatus("disputed").length;

  return (
    "🛡 <b>Админ-панель Notcoin Escrow</b>\n\n" +
    `📊 <b>Статистика сделок:</b>\n` +
    `🆕 Новых: <b>${newDeals}</b>\n` +
    `⏳ На проверке: <b>${pendingDeals}</b>\n` +
    `💰 Оплачено: <b>${paidDeals}</b>\n` +
    `✅ Завершено: <b>${completed}</b>\n` +
    `⚠️ Споры: <b>${disputed}</b>\n` +
    `📋 Всего: <b>${all.length}</b>\n\n` +
    `Выберите раздел:`
  );
}

export function adminMenuKeyboard(userId: number) {
  const kb = new InlineKeyboard()
    .text("🆕 Новые", "admin:deals:new").text("⏳ На проверке", "admin:deals:payment_pending").row()
    .text("💰 Оплаченные", "admin:deals:paid").text("✅ Завершённые", "admin:deals:completed").row()
    .text("⚠️ Споры", "admin:deals:disputed").text("📋 Все сделки", "admin:deals:all").row()
    .text("📊 Статистика", "admin:stats").text("📢 Каналы", "admin:channels").row()
    .text("🎧 Поддержка", "admin:support").text("🏆 Выдать сделки", "admin:give_deals").row();

  if (isOwner(userId)) {
    kb.text("👥 Управление админами", "admin:admins").row();
  }

  kb.text("🔄 Обновить", "admin:refresh");
  return kb;
}

// ── Give deals ────────────────────────────────────────────────────────────────

export function adminGiveDealsText(): string {
  return (
    `🏆 <b>Выдать успешные сделки</b>\n\n` +
    `Введите ID пользователя и количество сделок:\n` +
    `Формат: <code>userId количество</code>\n\n` +
    `Пример: <code>123456789 10</code>\n\n` +
    `Или /cancel чтобы отменить.`
  );
}

export function adminGiveDealsKeyboard() {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Deals list ────────────────────────────────────────────────────────────────

export function dealsListText(filter: string): string {
  const statusFilter = filter as any;
  const deals = filter === "all" ? getAllDeals() : getDealsByStatus(statusFilter);
  const titles: Record<string, string> = {
    all: "📋 Все сделки", new: "🆕 Новые сделки",
    payment_pending: "⏳ На проверке", paid: "💰 Оплаченные",
    completed: "✅ Завершённые", disputed: "⚠️ Споры",
  };
  const title = titles[filter] ?? "📋 Сделки";

  if (deals.length === 0) return `${title}\n\nСделок не найдено.`;

  const lines = deals.slice(0, 20).map((d) =>
    `${statusEmoji(d.status)} #<code>${d.id}</code> | @${d.sellerUsername} | ${d.amount} ${d.currency}\n` +
    `   ${statusLabel(d.status)} · ${d.createdAt.toLocaleDateString("ru-RU")} · ${d.description.slice(0, 40)}${d.description.length > 40 ? "…" : ""}`
  );

  return `${title}\n\n${lines.join("\n\n")}${deals.length > 20 ? `\n\n…и ещё ${deals.length - 20}` : ""}`;
}

export function dealsListKeyboard(filter: string) {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Admin management ──────────────────────────────────────────────────────────

export function adminManageText(adminIds: number[]): string {
  if (adminIds.length === 0) return "👥 <b>Управление админами</b>\n\nАдминов нет.";
  const list = adminIds.map((id, i) => `${i + 1}. <code>${id}</code>`).join("\n");
  return `👥 <b>Управление админами</b>\n\n${list}\n\nФормат: <code>add 123456789</code> / <code>remove 123456789</code>`;
}

export function adminManageKeyboard() {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Channels management ───────────────────────────────────────────────────────

export function adminChannelsText(): string {
  return (
    `📢 <b>Настройка каналов</b>\n\n` +
    `• Канал успешных сделок: @${getDealsChannel()}\n` +
    `• Основной канал: @${getMainChannel()}\n\n` +
    `Отправьте команду для изменения:\n` +
    `<code>deals NoviyKanal</code> — канал сделок\n` +
    `<code>main NoviyKanal</code> — основной канал\n\n` +
    `Или /cancel чтобы выйти.`
  );
}

export function adminChannelsKeyboard() {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Stats management ──────────────────────────────────────────────────────────

export function adminStatsText(): string {
  const s = getStats();
  return (
    `📊 <b>Редактирование статистики</b>\n\n` +
    `Текущие значения:\n` +
    STAT_KEYS.map((k) => `• ${k.label}: <b>${s[k.key]}</b>`).join("\n") +
    `\n\nФормат: <code>volume $1 500 000</code> · <code>transactions 105000</code>\n` +
    `<code>successful 99000</code> · <code>rating 4.8/5.0</code> · <code>online 750</code>\n\n` +
    `Или /cancel чтобы выйти.`
  );
}

export function adminStatsKeyboard() {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Support account management ────────────────────────────────────────────────

export function adminSupportText(): string {
  return (
    `🎧 <b>Аккаунт поддержки</b>\n\n` +
    `Текущий: @${getSupportUsername()}\n\n` +
    `Отправьте новый юзернейм (с @ или без).\n` +
    `Пример: <code>@MySupport</code>\n\n` +
    `Или /cancel чтобы отменить.`
  );
}

export function adminSupportKeyboard() {
  return new InlineKeyboard().text("⬅️ Назад", "admin:back");
}

// ── Deal status helpers ───────────────────────────────────────────────────────

export function markDealPaid(dealId: string) {
  return updateDeal(dealId, { status: "paid", paidAt: new Date() });
}

export function markDealCompleted(dealId: string) {
  return updateDeal(dealId, { status: "completed", completedAt: new Date() });
}
