import { Bot, InlineKeyboard } from "grammy";
import { getOwnerIds } from "./config";
import type { Lang } from "./i18n";

export type AppealType = "suggestion" | "complaint";

export interface Appeal {
  id: number;
  userId: number;
  username: string;
  type: AppealType;
  text: string;
  createdAt: Date;
}

const appeals: Appeal[] = [];
let appealCounter = 1;

export function saveAppeal(data: Omit<Appeal, "id" | "createdAt">): Appeal {
  const appeal: Appeal = { ...data, id: appealCounter++, createdAt: new Date() };
  appeals.push(appeal);
  return appeal;
}

export function getAllAppeals(): Appeal[] {
  return [...appeals].reverse();
}

// Forward appeal to all known owners
export async function notifyOwners(bot: Bot, appeal: Appeal) {
  const typeLabel = appeal.type === "suggestion" ? "💡 Предложение" : "⚠️ Жалоба";
  const text =
    `${typeLabel} #${appeal.id}\n\n` +
    `👤 От: @${appeal.username} (<code>${appeal.userId}</code>)\n` +
    `🕐 ${appeal.createdAt.toLocaleString("ru-RU")}\n\n` +
    `📝 <b>Текст:</b>\n${appeal.text}`;

  const ownerIds = getOwnerIds();
  for (const ownerId of ownerIds) {
    try {
      await bot.api.sendMessage(ownerId, text, { parse_mode: "HTML" });
    } catch {
      // Owner hasn't started the bot yet — skip
    }
  }
}

// Appeal menu texts per language
export const APPEAL_TEXTS: Record<Lang, {
  menuText: string;
  btnSuggest: string;
  btnComplain: string;
  btnBack: string;
  promptSuggestion: string;
  promptComplaint: string;
  cancelHint: string;
  sent: string;
  cancelled: string;
}> = {
  ru: {
    menuText:
      "<b>Notcoin</b>\n<i>Центр обращений</i>\n\n" +
      "Площадка для предложений и жалоб. Каждое обращение проверяется вручную.\n\n" +
      "———\n\n" +
      "<b>Предложения</b>\n" +
      "→ Функционал и новые фичи\n" +
      "→ Интеграции с биржами\n" +
      "→ Отзывы о работе сервиса\n\n" +
      "<b>Жалобы</b>\n" +
      "→ Спорные транзакции\n" +
      "→ Технические сбои\n" +
      "→ Нарушения правил\n" +
      "→ Подозрение на скам\n\n" +
      "———\n\n" +
      "<b>Регламент</b>\n" +
      "→ Ответ в течение 24 часов\n" +
      "→ Полная конфиденциальность\n" +
      "→ Скам — мгновенная реакция\n" +
      "→ Лучшие идеи внедряются\n\n" +
      "Выберите тип обращения:",
    btnSuggest: "💡 Предложить",
    btnComplain: "⚠️ Пожаловаться",
    btnBack: "⬅️ Назад",
    promptSuggestion:
      "💡 <b>Предложение</b>\n\nОпишите вашу идею или предложение в одном сообщении.\nОтправьте /cancel чтобы отменить.",
    promptComplaint:
      "⚠️ <b>Жалоба</b>\n\nОпишите проблему в одном сообщении. Если речь о пользователе — укажите его @username/ID. Отправьте /cancel чтобы отменить.",
    cancelHint: "/cancel",
    sent: "✅ Ваше обращение отправлено! Мы рассмотрим его в течение 24 часов.",
    cancelled: "❌ Обращение отменено.",
  },
  en: {
    menuText:
      "<b>Notcoin</b>\n<i>Appeals Center</i>\n\n" +
      "Platform for suggestions and complaints. Each appeal is reviewed manually.\n\n" +
      "———\n\n" +
      "<b>Suggestions</b>\n" +
      "→ Features and new functionality\n" +
      "→ Exchange integrations\n" +
      "→ Service feedback\n\n" +
      "<b>Complaints</b>\n" +
      "→ Disputed transactions\n" +
      "→ Technical issues\n" +
      "→ Rule violations\n" +
      "→ Suspected scam\n\n" +
      "———\n\n" +
      "<b>Policy</b>\n" +
      "→ Response within 24 hours\n" +
      "→ Full confidentiality\n" +
      "→ Scam — instant reaction\n" +
      "→ Best ideas are implemented\n\n" +
      "Choose appeal type:",
    btnSuggest: "💡 Suggest",
    btnComplain: "⚠️ Complain",
    btnBack: "⬅️ Back",
    promptSuggestion:
      "💡 <b>Suggestion</b>\n\nDescribe your idea or suggestion in one message.\nSend /cancel to abort.",
    promptComplaint:
      "⚠️ <b>Complaint</b>\n\nDescribe the problem in detail in one message.\nSend /cancel to abort.",
    cancelHint: "/cancel",
    sent: "✅ Your appeal has been sent! We will review it within 24 hours.",
    cancelled: "❌ Appeal cancelled.",
  },
  ar: {
    menuText:
      "<b>Notcoin</b>\n<i>مركز الاستئنافات</i>\n\n" +
      "منصة للمقترحات والشكاوى. يتم مراجعة كل استئناف يدوياً.\n\n" +
      "———\n\n" +
      "<b>المقترحات</b>\n" +
      "→ الميزات والوظائف الجديدة\n" +
      "→ تكاملات البورصة\n" +
      "→ آراء حول الخدمة\n\n" +
      "<b>الشكاوى</b>\n" +
      "→ المعاملات المتنازع عليها\n" +
      "→ المشاكل التقنية\n" +
      "→ انتهاكات القواعد\n" +
      "→ الاشتباه بالاحتيال\n\n" +
      "———\n\n" +
      "<b>اللوائح</b>\n" +
      "→ الرد خلال 24 ساعة\n" +
      "→ سرية تامة\n" +
      "→ الاحتيال — استجابة فورية\n" +
      "→ أفضل الأفكار يتم تطبيقها\n\n" +
      "اختر نوع الاستئناف:",
    btnSuggest: "💡 اقتراح",
    btnComplain: "⚠️ شكوى",
    btnBack: "⬅️ رجوع",
    promptSuggestion:
      "💡 <b>اقتراح</b>\n\nصف فكرتك أو اقتراحك في رسالة واحدة.\nأرسل /cancel للإلغاء.",
    promptComplaint:
      "⚠️ <b>شكوى</b>\n\nصف المشكلة بالتفصيل في رسالة واحدة.\nأرسل /cancel للإلغاء.",
    cancelHint: "/cancel",
    sent: "✅ تم إرسال استئنافك! سنراجعه خلال 24 ساعة.",
    cancelled: "❌ تم إلغاء الاستئناف.",
  },
  zh: {
    menuText:
      "<b>Notcoin</b>\n<i>申诉中心</i>\n\n" +
      "建议和投诉平台。每个申诉都经过人工审核。\n\n" +
      "———\n\n" +
      "<b>建议</b>\n" +
      "→ 功能和新特性\n" +
      "→ 交易所集成\n" +
      "→ 服务反馈\n\n" +
      "<b>投诉</b>\n" +
      "→ 争议交易\n" +
      "→ 技术问题\n" +
      "→ 规则违反\n" +
      "→ 疑似欺诈\n\n" +
      "———\n\n" +
      "<b>规章制度</b>\n" +
      "→ 24小时内回复\n" +
      "→ 完全保密\n" +
      "→ 欺诈——即时反应\n" +
      "→ 最佳创意将被实施\n\n" +
      "选择申诉类型：",
    btnSuggest: "💡 建议",
    btnComplain: "⚠️ 投诉",
    btnBack: "⬅️ 返回",
    promptSuggestion:
      "💡 <b>建议</b>\n\n请在一条消息中描述您的想法或建议。\n发送 /cancel 取消。",
    promptComplaint:
      "⚠️ <b>投诉</b>\n\n请在一条消息中详细描述问题。\n发送 /cancel 取消。",
    cancelHint: "/cancel",
    sent: "✅ 您的申诉已发送！我们将在24小时内审查。",
    cancelled: "❌ 申诉已取消。",
  },
};

export function appealMenuKeyboard(lang: Lang) {
  const t = APPEAL_TEXTS[lang];
  return new InlineKeyboard()
    .text(t.btnSuggest, "appeal:suggestion").row()
    .text(t.btnComplain, "appeal:complaint").row()
    .text(t.btnBack, "appeal:back");
}

export function appealBackKeyboard(lang: Lang) {
  const t = APPEAL_TEXTS[lang];
  return new InlineKeyboard().text(t.btnBack, "appeal:back");
}
