import { Bot, InlineKeyboard } from "grammy";
import { logger } from "../lib/logger";
import { LANGS, RULES_URL, T, type Lang } from "./i18n";
import { getSession, setSession } from "./session";
import {
  OWNER_USERNAMES, registerOwner,
  isAdmin, isOwner, addAdmin, removeAdmin, getAdminIds,
  getSupportUsername, setSupportUsername,
  getDealsChannel, setDealsChannel, getMainChannel, setMainChannel,
} from "./config";

/** Escape HTML special characters in user-supplied text before embedding in parse_mode:HTML */
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
import { encodeRefCode, decodeRefCode, refLink, registerReferral, getReferralCount } from "./referrals";
import {
  getRequisites, setTonWallet, setCard,
  reqMenuKeyboard, countryKeyboard, backToMenuKeyboard, getCountry,
} from "./requisites";
import { appealMenuKeyboard, APPEAL_TEXTS, saveAppeal, notifyOwners } from "./appeals";
import {
  adminMenuText, adminMenuKeyboard,
  dealsListText, dealsListKeyboard,
  adminManageText, adminManageKeyboard,
  adminSupportText, adminSupportKeyboard,
  adminStatsText, adminStatsKeyboard,
  adminChannelsText, adminChannelsKeyboard,
  adminGiveDealsText, adminGiveDealsKeyboard,
  adminPosterText, adminPosterKeyboard,
} from "./admin";
import { getStats, setStats, STAT_KEYS } from "./stats";
import { createDeal, getDeal, updateDeal, getDealsByUser, grantCompletedDeals, currencyLabel, type PayMethod } from "./deals";
import { creditBalance, getBalances, formatBalances, formatAllBalances } from "./balance";
import {
  startChannelPoster, stopChannelPoster,
  getPosterChannel, setPosterChannel,
  isPosterEnabled, setPosterEnabled,
} from "./channel-poster";

const token = process.env["TELEGRAM_BOT_TOKEN"];
if (!token) throw new Error("TELEGRAM_BOT_TOKEN is required but was not provided.");

export const bot = new Bot(token);

// ── Welcome text with dynamic channel placeholders ────────────────────────────

async function notifyAdmins(text: string, kb?: InlineKeyboard): Promise<void> {
  for (const adminId of getAdminIds()) {
    try {
      await bot.api.sendMessage(adminId, text, { parse_mode: "HTML", reply_markup: kb });
    } catch { /* admin may not have started the bot */ }
  }
}

function buildWelcomeText(lang: Lang): string {
  return T[lang].welcome
    .replace(/\{\{SUPPORT_USERNAME\}\}/g, getSupportUsername())
    .replace(/\{\{DEALS_CHANNEL\}\}/g, getDealsChannel())
    .replace(/\{\{MAIN_CHANNEL\}\}/g, getMainChannel());
}

// ── Main menu — InlineKeyboard ────────────────────────────────────────────────

function mainMenuKeyboard(lang: Lang): InlineKeyboard {
  const t = T[lang];
  return new InlineKeyboard()
    .text(t.btnNewDeal, "menu:new_deal").row()
    .text(t.btnBalance, "menu:balance").row()
    .text(t.btnStats, "menu:stats").text(t.btnReferrals, "menu:referrals").row()
    .text(t.btnAppeals, "menu:appeals").text(t.btnSupport, "menu:support").row()
    .text(t.btnLanguage, "menu:language");
}

function langKeyboard() {
  const kb = new InlineKeyboard();
  for (const l of LANGS) kb.text(l.label, `lang:${l.code}`).row();
  return kb;
}

function termsKeyboard(lang: Lang) {
  const t = T[lang];
  return new InlineKeyboard()
    .text(t.btnAccept, "terms:accept").row()
    .text(t.btnDecline, "terms:decline");
}

function termsText(lang: Lang) {
  return T[lang].terms.replace("{{RULES_URL}}", RULES_URL);
}

async function sendMainMenu(ctx: any, lang: Lang) {
  await ctx.reply(buildWelcomeText(lang), {
    parse_mode: "HTML",
    reply_markup: mainMenuKeyboard(lang),
    link_preview_options: { is_disabled: true },
  });
}

// ── Register owners on any interaction ────────────────────────────────────────

bot.use(async (ctx, next) => {
  const username = ctx.from?.username;
  const userId   = ctx.from?.id;
  if (username && userId && OWNER_USERNAMES.some((u) => u.toLowerCase() === username.toLowerCase())) {
    registerOwner(userId);
  }
  return next();
});

// ── /start ────────────────────────────────────────────────────────────────────

bot.command("start", async (ctx) => {
  const userId  = ctx.from!.id;
  const payload = ctx.match?.trim() ?? "";

  if (payload.startsWith("ref_")) {
    const referrerId = decodeRefCode(payload.slice(4));
    if (referrerId && referrerId !== userId) registerReferral(userId, referrerId);
  }

  if (payload.startsWith("deal_")) {
    const dealId = payload.slice(5);
    const deal   = getDeal(dealId);

    if (!deal || deal.status === "cancelled") {
      await ctx.reply("❌ Сделка не найдена или отменена.", {
        reply_markup: new InlineKeyboard().text("🏦 В меню", "menu:back"),
      });
      return;
    }

    if (deal.sellerId === userId) {
      await ctx.reply("⚠️ Это ваша собственная сделка. Дождитесь покупателя.");
      return;
    }

    if (deal.buyerId && deal.buyerId !== userId) {
      await ctx.reply("❌ К этой сделке уже присоединился другой покупатель.", {
        reply_markup: new InlineKeyboard().text("🏦 В меню", "menu:back"),
      });
      return;
    }

    if (["payment_pending", "paid", "completed", "disputed"].includes(deal.status)) {
      await ctx.reply("❌ Эта сделка уже завершена или находится на проверке.", {
        reply_markup: new InlineKeyboard().text("🏦 В меню", "menu:back"),
      });
      return;
    }

    const isNew = !deal.buyerId;
    if (isNew) {
      updateDeal(dealId, {
        buyerId: userId,
        buyerUsername: ctx.from!.username ?? String(userId),
        status: "buyer_joined",
      });

      const buyerName = ctx.from!.username ? `@${ctx.from!.username}` : String(userId);

      await notifyAdmins(
        `👤 <b>Покупатель присоединился к сделке</b>\n\n` +
        `ID сделки: #<code>${dealId}</code>\n` +
        `Покупатель: ${buyerName} (<code>${userId}</code>)\n` +
        `Продавец: @${deal.sellerUsername} (<code>${deal.sellerId}</code>)\n` +
        `💰 Сумма: ${deal.amount} ${deal.currency}\n` +
        `⚠️ Описание: ${deal.description}`,
      );
    }

    setSession(userId, { awaiting: null });

    await ctx.reply(
      `💼 <b>Информация о сделке #<code>${dealId}</code></b>\n\n` +
      `🤝 Вы покупатель в сделке.\n` +
      `✉️ Продавец: @${deal.sellerUsername}\n\n` +
      `⚠️ Вы покупаете: ${deal.description}\n\n` +
      `💰 Сумма к оплате: <b>${deal.amount} ${deal.currency}</b>\n\n` +
      `⊗ При возникновении вопросов — @${getSupportUsername()}`,
      {
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        reply_markup: new InlineKeyboard()
          .text("✅ Подтвердить оплату", `deal:confirm:${dealId}`).row()
          .text("⊗ Выйти со сделки", `deal:leave:${dealId}`),
      },
    );
    return;
  }

  setSession(userId, { awaiting: null });
  const { accepted, lang } = getSession(userId);
  if (accepted) {
    await sendMainMenu(ctx, lang);
  } else {
    await ctx.reply(T["en"].chooseLanguage, { reply_markup: langKeyboard() });
  }
});

// ── /cancel ───────────────────────────────────────────────────────────────────

bot.command("cancel", async (ctx) => {
  const userId = ctx.from!.id;
  const { lang, awaiting } = getSession(userId);
  setSession(userId, { awaiting: null, dealDraft: undefined });
  if (awaiting?.startsWith("appeal_")) await ctx.reply(APPEAL_TEXTS[lang].cancelled);
  else if (awaiting) await ctx.reply("❌ Отменено.");
  await sendMainMenu(ctx, lang);
});

// ── /admin ────────────────────────────────────────────────────────────────────

bot.command("admin", async (ctx) => {
  const userId = ctx.from!.id;
  if (!isAdmin(userId)) return;
  await ctx.reply(adminMenuText(), { parse_mode: "HTML", reply_markup: adminMenuKeyboard(userId) });
});

// ── /add — self top-up for anyone, or admin crediting another user ──────────
// Non-admin usage:  /add <сумма> <валюта>            → credits own balance
// Admin usage:      /add <userId> <сумма> <валюта>   → credits target user's balance

bot.command("add", async (ctx) => {
  const userId = ctx.from!.id;
  const parts  = (ctx.match ?? "").trim().split(/\s+/).filter(Boolean);
  const admin  = isAdmin(userId);

  if (admin && parts.length >= 3) {
    // Admin crediting another user's balance
    const targetId = parseInt(parts[0]!, 10);
    const amount   = parseFloat(parts[1]!.replace(",", "."));
    const currency = parts[2]!.toUpperCase();

    if (isNaN(targetId) || targetId <= 0) {
      await ctx.reply("❌ Неверный userId.", { parse_mode: "HTML" }); return;
    }
    if (isNaN(amount) || amount <= 0) {
      await ctx.reply("❌ Сумма должна быть больше нуля.", { parse_mode: "HTML" }); return;
    }

    let newBalance: number;
    try {
      newBalance = creditBalance(targetId, currency, amount);
    } catch (e: any) {
      await ctx.reply(`❌ ${e.message}`, { parse_mode: "HTML" }); return;
    }

    await ctx.reply(
      `✅ Пополнено:\nПользователь: <code>${targetId}</code>\nСумма: +${amount} ${currency}\nНовый баланс: <b>${newBalance} ${currency}</b>`,
      { parse_mode: "HTML" },
    );

    try {
      await bot.api.sendMessage(
        targetId,
        `✅ <b>Ваш баланс пополнен</b>\n\n+${amount} ${currency}\n\nПроверьте баланс в разделе 💲 Баланс.`,
        { parse_mode: "HTML" },
      );
    } catch { /* user may not have started bot */ }

    await notifyAdmins(
      `➕ <b>Пополнение баланса (админом)</b>\n\n` +
      `Кем: @${ctx.from!.username ?? "?"} (<code>${userId}</code>)\n` +
      `Пользователю: <code>${targetId}</code>\n` +
      `Сумма: +${amount} ${currency}`,
    );
    return;
  }

  // Self top-up — available to everyone
  if (parts.length < 2) {
    await ctx.reply(
      "❌ Формат: <code>/add &lt;сумма&gt; &lt;валюта&gt;</code>\n\nПример: <code>/add 100 TON</code>",
      { parse_mode: "HTML" },
    );
    return;
  }
  const amount   = parseFloat(parts[0]!.replace(",", "."));
  const currency = parts[1]!.toUpperCase();
  if (isNaN(amount) || amount <= 0) {
    await ctx.reply("❌ Сумма должна быть больше нуля.", { parse_mode: "HTML" }); return;
  }

  const newBalance = creditBalance(userId, currency, amount);
  const username = ctx.from!.username ? `@${ctx.from!.username}` : String(userId);
  await ctx.reply(
    `✅ <b>Баланс пополнен!</b>\n\n+${amount} ${currency}\nНовый баланс: <b>${newBalance} ${currency}</b>`,
    { parse_mode: "HTML" },
  );
  await notifyAdmins(
    `➕ <b>Пополнение баланса</b>\n\n` +
    `Пользователь: ${username} (<code>${userId}</code>)\n` +
    `Сумма: +${amount} ${currency}\n` +
    `Новый баланс: ${newBalance} ${currency}`,
  );
});

// ── /deals — выдать успешные сделки (доступно всем) ──────────────────────────
// Формат: /deals <userId> <количество>

bot.command("deals", async (ctx) => {
  const parts    = (ctx.match ?? "").trim().split(/\s+/).filter(Boolean);
  const targetId = parseInt(parts[0] ?? "", 10);
  const count    = parseInt(parts[1] ?? "", 10);

  if (parts.length < 2 || isNaN(targetId) || targetId <= 0 || isNaN(count) || count <= 0 || count > 10000) {
    await ctx.reply(
      "❌ Формат: <code>/deals userId количество</code>\n\nПример: <code>/deals 123456789 10</code>\n\nМакс: 10000.",
      { parse_mode: "HTML" },
    );
    return;
  }

  grantCompletedDeals(targetId, String(targetId), count);
  await ctx.reply(
    `✅ Пользователю <code>${targetId}</code> выдано <b>${count}</b> успешных сделок.`,
    { parse_mode: "HTML" },
  );

  try {
    await bot.api.sendMessage(
      targetId,
      `🏆 <b>Ваш аккаунт обновлён!</b>\n\nКоличество успешных сделок: <b>+${count}</b>\n\nПроверьте в разделе 💲 Баланс.`,
      { parse_mode: "HTML" },
    );
  } catch { /* пользователь мог не запустить бота */ }
});

// ── /menu ─────────────────────────────────────────────────────────────────────

bot.command("menu", async (ctx) => {
  const { lang, accepted } = getSession(ctx.from!.id);
  if (!accepted) { await ctx.reply(T["en"].chooseLanguage, { reply_markup: langKeyboard() }); return; }
  await sendMainMenu(ctx, lang);
});

// ── Language selection ────────────────────────────────────────────────────────

bot.callbackQuery(/^lang:(.+)$/, async (ctx) => {
  const lang = ctx.match[1] as Lang;
  if (!LANGS.find((l) => l.code === lang)) { await ctx.answerCallbackQuery(); return; }
  const userId = ctx.from.id;
  const wasAccepted = getSession(userId).accepted;
  setSession(userId, { lang, accepted: false, awaiting: null });
  const t = T[lang];
  await ctx.answerCallbackQuery(t.languageSet);
  try { await ctx.editMessageText(t.languageSet); } catch { /* unchanged */ }
  if (wasAccepted) {
    setSession(userId, { accepted: true });
    await sendMainMenu(ctx, lang);
  } else {
    await ctx.reply(termsText(lang), {
      parse_mode: "HTML",
      reply_markup: termsKeyboard(lang),
      link_preview_options: { is_disabled: true },
    });
  }
});

// ── Terms ─────────────────────────────────────────────────────────────────────

bot.callbackQuery("terms:accept", async (ctx) => {
  const userId = ctx.from.id;
  const { lang } = getSession(userId);
  setSession(userId, { accepted: true });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await ctx.reply(T[lang].acceptedNotice);
  await sendMainMenu(ctx, lang);
});

bot.callbackQuery("terms:decline", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await ctx.reply(T[lang].declined);
});

// ── Back to main menu ─────────────────────────────────────────────────────────

bot.callbackQuery("menu:back", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  setSession(ctx.from.id, { awaiting: null, dealDraft: undefined });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() }); } catch { /* ok */ }
  await sendMainMenu(ctx, lang);
});

// ── Deal creation ─────────────────────────────────────────────────────────────

bot.callbackQuery("menu:new_deal", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("🛡 Выберите вашу роль в сделке:", {
    reply_markup: new InlineKeyboard()
      .text("💼 Я Продавец", "deal:role:seller").row()
      .text("🛒 Я Покупатель", "deal:role:buyer").row()
      .text("Вернуться в меню", "menu:back"),
  });
});

bot.callbackQuery(/^deal:role:(seller|buyer)$/, async (ctx) => {
  const role = ctx.match[1] as "seller" | "buyer";
  const { lang } = getSession(ctx.from.id);
  const t = T[lang];
  setSession(ctx.from.id, { dealDraft: { role, method: "ton" } });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await ctx.reply(t.dealChooseCurrency, {
    reply_markup: new InlineKeyboard()
      .text(t.btnCurrencyStars, "deal:method:stars").row()
      .text(t.btnCurrencyTon,   "deal:method:ton").row()
      .text(t.btnCurrencyGrn,   "deal:method:card_uah").row()
      .text(t.btnCurrencyRub,   "deal:method:card_rub").row()
      .text(t.btnBackToMenu,    "menu:back"),
  });
});

bot.callbackQuery(/^deal:method:(ton|card_rub|card_uah|stars)$/, async (ctx) => {
  const method = ctx.match[1] as PayMethod;
  const { dealDraft } = getSession(ctx.from.id);
  if (!dealDraft) { await ctx.answerCallbackQuery(); return; }
  setSession(ctx.from.id, { dealDraft: { ...dealDraft, method }, awaiting: "deal_amount" });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  let hint: string;
  if (method === "ton")       hint = "Введите сумму (TON) в формате: 100.5";
  else if (method === "card_rub") hint = "Введите сумму (RUB) в формате: 1000";
  else if (method === "card_uah") hint = "Введите сумму (GRN) в формате: 1000";
  else                        hint = "Введите сумму (Stars) в формате: 500";
  await ctx.reply(
    `💼 Создание сделки\n\n${hint}`,
    { reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
  );
});

// ── Buyer: confirm / leave deal ───────────────────────────────────────────────

bot.callbackQuery(/^deal:confirm:(.+)$/, async (ctx) => {
  const userId = ctx.from!.id;
  const dealId = ctx.match[1]!;
  const deal   = getDeal(dealId);
  if (!deal) { await ctx.answerCallbackQuery("Сделка не найдена"); return; }
  if (deal.buyerId !== userId) { await ctx.answerCallbackQuery("🚫 Вы не являетесь покупателем этой сделки"); return; }
  if (deal.status !== "buyer_joined") { await ctx.answerCallbackQuery("Оплата уже была обработана"); return; }

  // Deduct from buyer's balance
  const deductAmount = Number(deal.amount);
  if (!Number.isFinite(deductAmount) || deductAmount <= 0) {
    await ctx.answerCallbackQuery("Ошибка данных сделки");
    return;
  }
  try {
    creditBalance(userId, deal.currency, -deductAmount);
  } catch {
    await ctx.answerCallbackQuery();
    await ctx.reply(
      `❌ <b>Недостаточно средств</b>\n\n` +
      `На вашем балансе недостаточно ${deal.currency} для оплаты.\n` +
      `Сумма сделки: <b>${deal.amount} ${deal.currency}</b>\n\n` +
      `Пополните баланс через поддержку — @${getSupportUsername()}`,
      { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
    );
    return;
  }

  updateDeal(dealId, { status: "completed", completedAt: new Date() });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() }); } catch { /* ok */ }

  await ctx.reply(
    `✅ <b>Оплата прошла успешно!</b>\n\n` +
    `Сделка: #<code>${dealId}</code>\n` +
    `💰 Списано: <b>${deal.amount} ${deal.currency}</b>\n` +
    `⚠️ Товар: ${deal.description}\n\n` +
    `⏳ Ожидается передача товара через поддержку — @${getSupportUsername()}`,
    { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
  );

  try {
    await bot.api.sendMessage(
      deal.sellerId,
      `✅ <b>Покупатель оплатил сделку!</b>\n\n` +
      `Сделка: #<code>${dealId}</code>\n` +
      `Покупатель: @${deal.buyerUsername ?? "?"}\n` +
      `💰 Сумма: ${deal.amount} ${deal.currency}\n` +
      `⚠️ Товар: ${deal.description}\n\n` +
      `Передайте товар через поддержку — @${getSupportUsername()}`,
      { parse_mode: "HTML" },
    );
  } catch { /* ok */ }

  await notifyAdmins(
    `💰 <b>Сделка оплачена</b>\n\n` +
    `ID: #<code>${dealId}</code>\n` +
    `Покупатель: @${deal.buyerUsername ?? "?"} (<code>${deal.buyerId}</code>)\n` +
    `Продавец: @${deal.sellerUsername} (<code>${deal.sellerId}</code>)\n` +
    `💰 Сумма: ${deal.amount} ${deal.currency}\n` +
    `⚠️ Товар: ${deal.description}`,
  );
});


bot.callbackQuery(/^deal:leave:(.+)$/, async (ctx) => {
  const userId = ctx.from!.id;
  const dealId = ctx.match[1]!;
  const deal   = getDeal(dealId);
  if (deal && deal.buyerId === userId && deal.status === "buyer_joined") {
    updateDeal(dealId, { buyerId: undefined, buyerUsername: undefined, status: "new" });
  }
  await ctx.answerCallbackQuery("Вы вышли из сделки");
  try { await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() }); } catch { /* ok */ }
  const { lang } = getSession(userId);
  await sendMainMenu(ctx, lang);
});

// ── Language change from menu ─────────────────────────────────────────────────

bot.callbackQuery("menu:language", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  await ctx.answerCallbackQuery();
  await ctx.reply(T[lang].chooseLanguage, { reply_markup: langKeyboard() });
});

// ── Appeals ───────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:appeals", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  await ctx.answerCallbackQuery();
  await ctx.reply(APPEAL_TEXTS[lang].menuText, {
    parse_mode: "HTML",
    reply_markup: appealMenuKeyboard(lang),
  });
});

bot.callbackQuery("appeal:suggestion", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  setSession(ctx.from.id, { awaiting: "appeal_suggestion" });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await ctx.reply(APPEAL_TEXTS[lang].promptSuggestion, {
    parse_mode: "HTML",
    reply_markup: new InlineKeyboard().text(APPEAL_TEXTS[lang].btnBack, "appeal:back"),
  });
});

bot.callbackQuery("appeal:complaint", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  setSession(ctx.from.id, { awaiting: "appeal_complaint" });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await ctx.reply(APPEAL_TEXTS[lang].promptComplaint, {
    parse_mode: "HTML",
    reply_markup: new InlineKeyboard().text(APPEAL_TEXTS[lang].btnBack, "appeal:back"),
  });
});

bot.callbackQuery("appeal:back", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  setSession(ctx.from.id, { awaiting: null });
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
  await sendMainMenu(ctx, lang);
});

// ── Support ───────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:support", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  const supportUser = getSupportUsername();
  const text: Record<Lang, string> = {
    ru: "Для связи с поддержкой нажмите на кнопку ниже:",
    en: "To contact support, press the button below:",
    ar: "للتواصل مع الدعم، اضغط على الزر أدناه:",
    zh: "如需联系支持，请点击下方按钮：",
  };
  const back: Record<Lang, string> = {
    ru: "🔙 Вернуться в меню", en: "🔙 Back to menu",
    ar: "🔙 العودة إلى القائمة", zh: "🔙 返回菜单",
  };
  await ctx.answerCallbackQuery();
  await ctx.reply(text[lang], {
    reply_markup: new InlineKeyboard()
      .url("🎧 Поддержка", `https://t.me/${supportUser}`).row()
      .text(back[lang], "menu:back"),
  });
});

// ── Balance ───────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:balance", async (ctx) => {
  const userId   = ctx.from!.id;
  const username = ctx.from!.username ? `@${ctx.from!.username}` : String(userId);
  const req      = getRequisites(userId);
  const tonStatus  = req.tonWallet ? `<code>${req.tonWallet.slice(0, 8)}…</code>` : "✅ Вывод сразу (новый пользователь)";
  const cardStatus = req.card      ? `<code>${req.card}</code>` : "✅ Вывод сразу (новый пользователь)";
  const balanceStr = formatAllBalances(userId);
  const completed  = getDealsByUser(userId).filter((d) => d.status === "completed").length;
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `<b>ВАШ БАЛАНС</b>\n\n🤝 Пользователь: ${username}\n\n<b>💰 Текущий баланс:</b>\n${balanceStr}\n\n` +
    `💳 <b>Информация о выводе средств:</b>\n⚫ TON-кошелек:  ${tonStatus}\n💳 Карта / СБП:  ${cardStatus}\n\n` +
    `🗂 <b>Информация:</b>\n• Комиссия системы: 1%\n• Вывод доступен на карту, номер или TON-кошелек\n\n` +
    `💼 Успешных сделок: ${completed}`,
    {
      parse_mode: "HTML",
      reply_markup: new InlineKeyboard()
        .text("➕ Пополнить баланс", "balance:topup").row()
        .text("💲 Вывести средства", "balance:withdraw").row()
        .text("✉️ История операций", "balance:history").row()
        .text("🏦 Вернуться в меню", "menu:back"),
    },
  );
});

bot.callbackQuery("balance:topup", async (ctx) => {
  const userId = ctx.from!.id;
  setSession(userId, { awaiting: "topup_balance" });
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `➕ <b>Пополнение баланса</b>\n\n` +
    `Отправьте сумму и валюту через пробел.\n` +
    `Пример: <code>100 TON</code>, <code>1000 RUB</code>, <code>1000 UAH</code> или <code>500 Stars</code>\n\n` +
    `Или /cancel чтобы отменить.`,
    { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
  );
});

bot.callbackQuery("balance:history", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("📋 <b>История операций</b>\n\nУ вас пока нет завершённых операций.", {
    parse_mode: "HTML",
    reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back"),
  });
});

bot.callbackQuery("balance:withdraw", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `<b>ВЫВОД СРЕДСТВ</b>\n\n<b>Ваши балансы:</b>\n💲 0.00 (Пусто)\n\nВыберите способ вывода:`,
    {
      parse_mode: "HTML",
      reply_markup: new InlineKeyboard()
        .text("💳 На карту / по номеру", "balance:via:card").row()
        .text("🎰 На TON-кошелек", "balance:via:ton").row()
        .text("⭐ На Stars", "balance:via:stars").row()
        .text("🎰 Вернуться в меню", "menu:back"),
    },
  );
});

function withdrawSupportKeyboard() {
  return new InlineKeyboard()
    .url("🎧 Написать в поддержку", `https://t.me/${getSupportUsername()}`).row()
    .text("🎰 Вернуться в меню", "menu:back");
}

bot.callbackQuery("balance:via:card", async (ctx) => {
  const req = getRequisites(ctx.from.id);
  const info = req.card ? `Ваш реквизит: <code>${req.card}</code>` : "Реквизит не указан. Добавьте карту в разделе <b>Реквизиты</b>.";
  await ctx.answerCallbackQuery();
  await ctx.reply(`💳 <b>Вывод на карту / по номеру</b>\n\n${info}\n\nДля вывода обратитесь к поддержке — оператор проведёт платёж вручную.\n\n• Комиссия: 1%`,
    { parse_mode: "HTML", reply_markup: withdrawSupportKeyboard() });
});

bot.callbackQuery("balance:via:ton", async (ctx) => {
  const req = getRequisites(ctx.from.id);
  const info = req.tonWallet ? `Ваш кошелёк: <code>${req.tonWallet}</code>` : "TON-кошелёк не указан. Добавьте его в разделе <b>Реквизиты</b>.";
  await ctx.answerCallbackQuery();
  await ctx.reply(`⚫ <b>Вывод на TON-кошелек</b>\n\n${info}\n\nДля вывода обратитесь к поддержке.\n\n• Комиссия: 1%\n• Минимум: 2.0 TON`,
    { parse_mode: "HTML", reply_markup: withdrawSupportKeyboard() });
});

bot.callbackQuery("balance:via:stars", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(`⭐ <b>Вывод через Telegram Stars</b>\n\nДля вывода обратитесь к поддержке.\n\n• Комиссия: 1%`,
    { parse_mode: "HTML", reply_markup: withdrawSupportKeyboard() });
});

// ── Requisites ────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:requisites", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("✉️ <b>Управление реквизитами</b>\n\nИспользуйте кнопки ниже чтобы добавить/изменить реквизиты ✈️",
    { parse_mode: "HTML", reply_markup: reqMenuKeyboard() });
});

bot.callbackQuery("req:ton", async (ctx) => {
  setSession(ctx.from.id, { awaiting: "req_ton" });
  await ctx.answerCallbackQuery();
  await ctx.reply(
    "⚫ <b>Добавьте ваш TON-кошелек:</b>\n\nПожалуйста, отправьте адрес вашего кошелька\n\n<b>Важно:</b>\n• Минимальная сумма вывода: 2.0 TON",
    { parse_mode: "HTML", reply_markup: backToMenuKeyboard() },
  );
});

bot.callbackQuery("req:card", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(
    "🌐 <b>Выберите регион вашей карты / телефона:</b>\n\nПоддерживаются карты и номера России, Казахстана, Украины и Беларуси.",
    { parse_mode: "HTML", reply_markup: countryKeyboard() },
  );
});

bot.callbackQuery(/^req:country:(.+)$/, async (ctx) => {
  const code    = ctx.match[1]!;
  const country = getCountry(code);
  if (!country) { await ctx.answerCallbackQuery(); return; }
  setSession(ctx.from.id, { awaiting: "req_card", reqCountry: code });
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `💳 <b>Добавьте вашу карту или номер телефона (${country.name}):</b>\n\nПожалуйста, отправьте номер карты (16 цифр) или телефон (СБП/перевод)\n\n<b>Важно:</b>\n• Минимальная сумма вывода: ${country.minWithdraw}`,
    { parse_mode: "HTML", reply_markup: backToMenuKeyboard() },
  );
});

// ── Stats ─────────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:stats", async (ctx) => {
  const { lang } = getSession(ctx.from.id);
  const s = getStats();
  const supportUser = getSupportUsername();
  const texts: Record<Lang, string> = {
    ru:
      `Статистика биржи\n\n` +
      `→ Объём торгов · <b>${s.volume}</b>\n→ Транзакций · <b>${s.transactions}</b>\n` +
      `→ Успешных · <b>${s.successful}</b>\n→ Рейтинг · <b>${s.rating}</b>\n→ Онлайн сейчас · <b>${s.online}</b>\n\n———\n\n` +
      `<b>Преимущества</b>\n\n→ Гарант на каждую транзакцию\n→ Моментальная выдача активов\n` +
      `→ Защита от скам-схем\n→ Проверенные продавцы\n→ Поддержка 24/7\n\n` +
      `Связь · @${supportUser}\n\n<i>Котировки обновляются каждые 5 минут</i>`,
    en:
      `Exchange Statistics\n\n` +
      `→ Volume · <b>${s.volume}</b>\n→ Transactions · <b>${s.transactions}</b>\n` +
      `→ Successful · <b>${s.successful}</b>\n→ Rating · <b>${s.rating}</b>\n→ Online · <b>${s.online}</b>\n\n———\n\n` +
      `<b>Advantages</b>\n\n→ Guarantee on every transaction\n→ Instant delivery\n` +
      `→ Scam protection\n→ Verified sellers\n→ 24/7 support\n\n` +
      `Contact · @${supportUser}\n\n<i>Quotes update every 5 minutes</i>`,
    ar:
      `إحصائيات\n\n→ الحجم · <b>${s.volume}</b>\n→ المعاملات · <b>${s.transactions}</b>\n` +
      `→ الناجحة · <b>${s.successful}</b>\n→ التقييم · <b>${s.rating}</b>\n→ متصل · <b>${s.online}</b>\n\n———\n\n` +
      `<b>المزايا</b>\n\n→ ضمان\n→ تسليم فوري\n→ حماية\n→ بائعون موثوقون\n→ دعم 24/7\n\n` +
      `التواصل · @${supportUser}\n\n<i>تُحدَّث كل 5 دقائق</i>`,
    zh:
      `交易所统计\n\n→ 交易量 · <b>${s.volume}</b>\n→ 笔数 · <b>${s.transactions}</b>\n` +
      `→ 成功 · <b>${s.successful}</b>\n→ 评分 · <b>${s.rating}</b>\n→ 在线 · <b>${s.online}</b>\n\n———\n\n` +
      `<b>优势</b>\n\n→ 担保\n→ 即时交割\n→ 防欺诈\n→ 认证卖家\n→ 24/7\n\n` +
      `联系 · @${supportUser}\n\n<i>每5分钟更新</i>`,
  };
  const back: Record<Lang, string> = { ru: "🏦 Вернуться в меню", en: "🏦 Back", ar: "🏦 رجوع", zh: "🏦 返回" };
  await ctx.answerCallbackQuery();
  await ctx.reply(texts[lang], {
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: new InlineKeyboard().text(back[lang], "menu:back"),
  });
});

// ── Referrals ─────────────────────────────────────────────────────────────────

bot.callbackQuery("menu:referrals", async (ctx) => {
  const userId = ctx.from.id;
  const { lang } = getSession(userId);
  const botUsername = ctx.me.username;
  const link  = refLink(botUsername, userId);
  const count = getReferralCount(userId);
  const texts: Record<Lang, string> = {
    ru:
      `→ Рефералов · <b>${count}</b>\n\nВаша ссылка\n<code>${link}</code>\n\n———\n\n` +
      `<b>Как это работает</b>\n\n→ Бонус за каждого нового пользователя\n→ Доход растёт пропорционально\n→ Начисления со всех операций\n\n` +
      `<i>Поделитесь ссылкой и растите вместе с биржей</i>`,
    en:
      `→ Referrals · <b>${count}</b>\n\nYour link\n<code>${link}</code>\n\n———\n\n` +
      `<b>How it works</b>\n\n→ Bonus for every new user\n→ Income grows proportionally\n→ Accruals from all operations\n\n` +
      `<i>Share the link and grow with the exchange</i>`,
    ar:
      `→ الإحالات · <b>${count}</b>\n\nرابطك\n<code>${link}</code>\n\n———\n\n` +
      `<b>كيف يعمل</b>\n\n→ مكافأة لكل مستخدم\n→ دخل متناسب\n→ مستحقات من العمليات\n\n<i>شارك الرابط</i>`,
    zh:
      `→ 推荐人数 · <b>${count}</b>\n\n您的链接\n<code>${link}</code>\n\n———\n\n` +
      `<b>如何运作</b>\n\n→ 每位新用户奖励\n→ 收入按比例增长\n→ 所有操作均有收益\n\n<i>分享链接，共同成长</i>`,
  };
  const shareText: Record<Lang, string> = { ru: "🔗 Поделиться ссылкой", en: "🔗 Share link", ar: "🔗 مشاركة", zh: "🔗 分享链接" };
  const back: Record<Lang, string> = { ru: "⬅️ Назад", en: "⬅️ Back", ar: "⬅️ رجوع", zh: "⬅️ 返回" };
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent("🔒 Notcoin Escrow — безопасные сделки с гарантом")}`;
  await ctx.answerCallbackQuery();
  await ctx.reply(texts[lang], {
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: new InlineKeyboard().url(shareText[lang], shareUrl).row().text(back[lang], "menu:back"),
  });
});

// ── Admin panel callbacks ─────────────────────────────────────────────────────

bot.callbackQuery("admin:refresh", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  await ctx.answerCallbackQuery("🔄 Обновлено");
  try { await ctx.editMessageText(adminMenuText(), { parse_mode: "HTML", reply_markup: adminMenuKeyboard(userId) }); } catch { /* ok */ }
});

bot.callbackQuery("admin:back", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: null });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminMenuText(), { parse_mode: "HTML", reply_markup: adminMenuKeyboard(userId) }); } catch { /* ok */ }
});

bot.callbackQuery(/^admin:deals:(.+)$/, async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  const filter = ctx.match[1]!;
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(dealsListText(filter), { parse_mode: "HTML", reply_markup: dealsListKeyboard(filter) }); } catch { /* ok */ }
});

bot.callbackQuery("admin:admins", async (ctx) => {
  const userId = ctx.from.id;
  // Owner-only: managing admins is a privileged operation
  if (!isOwner(userId)) { await ctx.answerCallbackQuery("🚫 Только для владельца"); return; }
  setSession(userId, { awaiting: "admin_manage" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminManageText(getAdminIds()), { parse_mode: "HTML", reply_markup: adminManageKeyboard() }); } catch { /* ok */ }
});

bot.callbackQuery("admin:stats", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: "admin_stats" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminStatsText(), { parse_mode: "HTML", reply_markup: adminStatsKeyboard() }); } catch { /* ok */ }
});

bot.callbackQuery("admin:channels", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: "admin_channels" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminChannelsText(), { parse_mode: "HTML", reply_markup: adminChannelsKeyboard() }); } catch { /* ok */ }
});

bot.callbackQuery("admin:support", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: "admin_support" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminSupportText(), { parse_mode: "HTML", reply_markup: adminSupportKeyboard() }); } catch { /* ok */ }
});

bot.callbackQuery("admin:give_deals", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: "admin_give_deals" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminGiveDealsText(), { parse_mode: "HTML", reply_markup: adminGiveDealsKeyboard() }); } catch { /* ok */ }
});

bot.callbackQuery("admin:poster", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  setSession(userId, { awaiting: "admin_poster" });
  await ctx.answerCallbackQuery();
  try { await ctx.editMessageText(adminPosterText(), { parse_mode: "HTML", reply_markup: adminPosterKeyboard(isPosterEnabled()) }); } catch { /* ok */ }
});

bot.callbackQuery("admin:poster:toggle", async (ctx) => {
  const userId = ctx.from.id;
  if (!isAdmin(userId)) { await ctx.answerCallbackQuery("🚫 Нет доступа"); return; }
  const newState = !isPosterEnabled();
  setPosterEnabled(newState);
  if (newState) {
    startChannelPoster(bot);
  } else {
    stopChannelPoster();
  }
  await ctx.answerCallbackQuery(newState ? "🟢 Постер включён" : "🔴 Постер выключен");
  try { await ctx.editMessageText(adminPosterText(), { parse_mode: "HTML", reply_markup: adminPosterKeyboard(newState) }); } catch { /* ok */ }
});

// ── guard: require accepted terms ─────────────────────────────────────────────

bot.use(async (ctx, next) => {
  if (!ctx.from) return next();
  const userId = ctx.from.id;
  if (isAdmin(userId)) return next();
  const { accepted, awaiting } = getSession(userId);
  // If user is mid-flow (awaiting input), let message through regardless of accepted state
  if (awaiting !== null) return next();
  if (!accepted && ctx.message?.text && !ctx.message.text.startsWith("/")) {
    await ctx.reply(T[getSession(userId).lang].declined);
    return;
  }
  return next();
});

// ── message:text — input handler ──────────────────────────────────────────────

bot.on("message:text", async (ctx) => {
  const userId = ctx.from.id;
  const text   = ctx.message.text;
  const { lang, awaiting, dealDraft } = getSession(userId);
  const at = APPEAL_TEXTS[lang];

  if (awaiting === "deal_amount" && dealDraft) {
    const cleaned = text.trim().replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(cleaned) || parseFloat(cleaned) <= 0) {
      await ctx.reply("❌ Неверный формат. Введите число, например: <code>100.5</code>", {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back"),
      });
      return;
    }
    setSession(userId, { dealDraft: { ...dealDraft, amount: cleaned }, awaiting: "deal_description" });
    await ctx.reply(
      "Укажите, что вы предлагаете в этой сделке. Пример: 10 Кепок и Пепе…",
      { reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
    );
    return;
  }

  if (awaiting === "deal_description" && dealDraft?.amount) {
    setSession(userId, { awaiting: null, dealDraft: undefined });
    const currency = currencyLabel(dealDraft.method);
    const deal = createDeal({
      sellerId: userId,
      sellerUsername: ctx.from.username ?? String(userId),
      role: dealDraft.role,
      method: dealDraft.method,
      amount: dealDraft.amount,
      currency,
      description: text.trim(),
    });
    const botUsername = ctx.me.username;
    const dealLink = `https://t.me/${botUsername}?start=deal_${deal.id}`;

    await notifyAdmins(
      `🆕 <b>Создана новая сделка</b>\n\n` +
      `ID: #<code>${deal.id}</code>\n` +
      `Продавец: @${deal.sellerUsername} (<code>${deal.sellerId}</code>)\n` +
      `💰 Сумма: ${deal.amount} ${deal.currency}\n` +
      `⚠️ Описание: ${deal.description}`,
    );

    await ctx.reply(
      `✅ <b>Сделка успешно создана!</b>\n\n` +
      `Сумма: ${deal.amount} ${deal.currency}\n` +
      `✦ Валюта: ${deal.currency}\n` +
      `⚠️ Описание: ${deal.description}\n` +
      `Ссылка для покупателя:\n<a href="${dealLink}">${dealLink}</a>\n\n` +
      `Скопируйте ссылку и отправьте покупателю.`,
      {
        parse_mode: "HTML",
        link_preview_options: { is_disabled: false },
        reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back"),
      },
    );
    return;
  }

  if (awaiting === "topup_balance") {
    const parts = text.trim().split(/\s+/);
    const amount   = parseFloat((parts[0] ?? "").replace(",", "."));
    const currency = (parts[1] ?? "").toUpperCase();
    if (parts.length !== 2 || isNaN(amount) || amount <= 0 || !currency) {
      await ctx.reply(
        "❌ Формат: <code>сумма валюта</code>\nПример: <code>100 TON</code>",
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
      );
      return;
    }
    const newBalance = creditBalance(userId, currency, amount);
    setSession(userId, { awaiting: null });
    const username = ctx.from.username ? `@${ctx.from.username}` : String(userId);
    await ctx.reply(
      `✅ <b>Баланс пополнен!</b>\n\n+${amount} ${currency}\nНовый баланс: <b>${newBalance} ${currency}</b>`,
      { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🏦 Вернуться в меню", "menu:back") },
    );
    await notifyAdmins(
      `➕ <b>Пополнение баланса</b>\n\n` +
      `Пользователь: ${username} (<code>${userId}</code>)\n` +
      `Сумма: +${amount} ${currency}\n` +
      `Новый баланс: ${newBalance} ${currency}`,
    );
    return;
  }

  if (awaiting === "appeal_suggestion" || awaiting === "appeal_complaint") {
    const type = awaiting === "appeal_suggestion" ? "suggestion" : "complaint";
    setSession(userId, { awaiting: null });
    const appeal = saveAppeal({ userId, username: ctx.from.username ?? String(userId), type, text });
    await notifyOwners(bot, appeal);
    await ctx.reply(at.sent);
    await sendMainMenu(ctx, lang);
    return;
  }

  if (awaiting === "admin_channels" && isAdmin(userId)) {
    const parts = text.trim().split(/\s+/);
    const cmd   = parts[0];
    const val   = parts[1]?.replace(/^@/, "");
    if (parts.length === 2 && val && (cmd === "deals" || cmd === "main" || cmd === "support")) {
      if (cmd === "deals")   setDealsChannel(val);
      else if (cmd === "main")    setMainChannel(val);
      else                        setSupportUsername(val);
      const label = cmd === "deals" ? "Канал сделок" : cmd === "main" ? "Основной канал" : "Поддержка";
      await ctx.reply(`✅ ${label} обновлён: @${val}\n\n${adminChannelsText()}`, {
        parse_mode: "HTML",
        reply_markup: adminChannelsKeyboard(),
      });
    } else {
      await ctx.reply(
        "❌ Формат:\n<code>deals КаналСделок</code>\n<code>main ОсновнойКанал</code>\n<code>support АккПоддержки</code>",
        { parse_mode: "HTML" },
      );
    }
    return;
  }

  if (awaiting === "admin_stats" && isAdmin(userId)) {
    const spaceIdx = text.indexOf(" ");
    if (spaceIdx !== -1) {
      const key   = text.slice(0, spaceIdx).trim() as any;
      const value = text.slice(spaceIdx + 1).trim();
      if (STAT_KEYS.map((k) => k.key).includes(key)) {
        setStats({ [key]: value });
        const label = STAT_KEYS.find((k) => k.key === key)!.label;
        await ctx.reply(`✅ <b>${label}</b> → <b>${value}</b>\n\n${adminStatsText()}`, {
          parse_mode: "HTML",
          reply_markup: adminStatsKeyboard(),
        });
        return;
      }
    }
    await ctx.reply("❌ Формат: <code>volume $1 500 000</code>", { parse_mode: "HTML" });
    return;
  }

  if (awaiting === "admin_support" && isAdmin(userId)) {
    const username = text.trim().replace(/^@/, "");
    if (!username || username.includes(" ")) {
      await ctx.reply("❌ Неверный формат.", { reply_markup: adminSupportKeyboard() });
      return;
    }
    setSupportUsername(username);
    setSession(userId, { awaiting: null });
    await ctx.reply(`✅ Аккаунт поддержки: @${username}`, {
      parse_mode: "HTML",
      reply_markup: adminSupportKeyboard(),
    });
    return;
  }

  if (awaiting === "admin_manage" && isAdmin(userId)) {
    const parts = text.trim().split(/\s+/);
    if (parts.length === 2 && (parts[0] === "add" || parts[0] === "remove")) {
      const targetId = parseInt(parts[1]!, 10);
      if (isNaN(targetId)) {
        await ctx.reply("❌ Неверный ID.", { parse_mode: "HTML" }); return;
      }
      if (parts[0] === "add") {
        addAdmin(targetId);
        await ctx.reply(`✅ Добавлен: <code>${targetId}</code>`, { parse_mode: "HTML", reply_markup: adminManageKeyboard() });
      } else {
        const removed = removeAdmin(targetId);
        await ctx.reply(removed ? `✅ Удалён: <code>${targetId}</code>` : `⚠️ Нельзя удалить владельца.`,
          { parse_mode: "HTML", reply_markup: adminManageKeyboard() });
      }
    } else {
      await ctx.reply("❌ Формат: <code>add 123456789</code>", { parse_mode: "HTML" });
    }
    return;
  }

  if (awaiting === "admin_poster" && isAdmin(userId)) {
    const ch = text.trim().replace(/^@/, "");
    if (!ch || ch.includes(" ")) {
      await ctx.reply("❌ Неверный формат. Отправьте @username канала.", { reply_markup: adminPosterKeyboard(isPosterEnabled()) }); return;
    }
    setPosterChannel(ch);
    setSession(userId, { awaiting: null });
    await ctx.reply(`✅ Канал постера изменён: @${ch}`, { parse_mode: "HTML", reply_markup: adminPosterKeyboard(isPosterEnabled()) });
    return;
  }

  if (awaiting === "admin_give_deals" && isAdmin(userId)) {
    const parts = text.trim().split(/\s+/);
    const targetId = parseInt(parts[0]!, 10);
    const count    = parseInt(parts[1]!, 10);
    if (parts.length < 2 || isNaN(targetId) || isNaN(count) || count <= 0 || count > 10000) {
      await ctx.reply(
        "❌ Формат: <code>userId количество</code>\nПример: <code>123456789 10</code>\n\nМакс: 10000.",
        { parse_mode: "HTML", reply_markup: adminGiveDealsKeyboard() },
      );
      return;
    }
    grantCompletedDeals(targetId, String(targetId), count);
    setSession(userId, { awaiting: null });
    await ctx.reply(
      `✅ Пользователю <code>${targetId}</code> выдано <b>${count}</b> успешных сделок.`,
      { parse_mode: "HTML", reply_markup: adminGiveDealsKeyboard() },
    );
    try {
      await bot.api.sendMessage(
        targetId,
        `🏆 <b>Ваш аккаунт обновлён!</b>\n\nКоличество успешных сделок: <b>+${count}</b>\n\nПроверьте в разделе 💲 Баланс.`,
        { parse_mode: "HTML" },
      );
    } catch { /* user may not have started bot */ }
    return;
  }

  if (awaiting === "req_ton") {
    const wallet = text.trim();
    if (wallet.length < 10) {
      await ctx.reply("❌ Неверный адрес.", { reply_markup: backToMenuKeyboard() }); return;
    }
    setTonWallet(userId, wallet);
    setSession(userId, { awaiting: null });
    const req = getRequisites(userId);
    await ctx.reply(
      `✅ <b>TON-кошелек успешно сохранен!</b>\n\n⚫ <b>Ваш текущий TON-кошелек:</b>\n<code>${req.tonWallet}</code>\n\n<b>Информация о выводе:</b>\n• Комиссия системы: 1%\n\n💼 Успешных сделок: 0`,
      { parse_mode: "HTML", reply_markup: backToMenuKeyboard() },
    );
    return;
  }

  if (awaiting === "req_card") {
    const { reqCountry } = getSession(userId);
    const country    = getCountry(reqCountry ?? "");
    const cardValue  = text.trim();
    if (!country || cardValue.length < 5) {
      await ctx.reply("❌ Неверный формат.", { reply_markup: backToMenuKeyboard() }); return;
    }
    setCard(userId, cardValue, country.code);
    setSession(userId, { awaiting: null, reqCountry: undefined });
    await ctx.reply(
      `✅ <b>Реквизиты успешно сохранены!</b>\n\n💳 <b>Ваш текущий реквизит:</b>\n${country.flag} <code>${cardValue}</code>\n\n<b>Информация о выводе:</b>\n• Комиссия системы: 1%\n\n💼 Успешных сделок: 0`,
      { parse_mode: "HTML", reply_markup: backToMenuKeyboard() },
    );
    return;
  }

  await sendMainMenu(ctx, lang);
});

// ── error handler ─────────────────────────────────────────────────────────────

bot.catch((err) => {
  logger.error({ err: err.error, update: err.ctx?.update }, "Bot error");
});

// ── start ─────────────────────────────────────────────────────────────────────

export async function startBot() {
  // Start channel poster (runs its own interval, independent of polling)
  startChannelPoster(bot);

  await bot.start({
    onStart(info) { logger.info({ username: info.username }, "Bot started"); },
  });
}
