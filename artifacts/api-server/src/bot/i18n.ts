export type Lang = "ru" | "en" | "ar" | "zh";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "ru", label: "🇷🇺 Русский" },
  { code: "en", label: "🇬🇧 English" },
  { code: "ar", label: "🇸🇦 العربية" },
  { code: "zh", label: "🇨🇳 中文" },
];

export const RULES_URL = "https://telegra.ph/Pravila-i-usloviya-servisa-06-06";

type Strings = {
  chooseLanguage: string;
  languageSet: string;
  mainMenu: string;
  btnNewDeal: string;
  btnMyDeals: string;
  btnBalance: string;
  btnRequisites: string;
  btnStats: string;
  btnReferrals: string;
  btnAppeals: string;
  btnSupport: string;
  btnLanguage: string;
  welcome: string;
  acceptedNotice: string;
  terms: string;
  btnAccept: string;
  btnDecline: string;
  declined: string;
  termsReadHere: string;
  dealChooseCurrency: string;
  btnCurrencyStars: string;
  btnCurrencyTon: string;
  btnCurrencyGrn: string;
  btnCurrencyRub: string;
  btnBackToMenu: string;
};

export const T: Record<Lang, Strings> = {
  ru: {
    chooseLanguage: "🌐 Выберите язык / Choose language / اختر اللغة:",
    languageSet: "✅ Язык успешно изменен на Русский!",
    mainMenu: "🏠 Главное меню",
    btnNewDeal: "🛒 Создать сделку",
    btnMyDeals: "📋 Мои сделки",
    btnBalance: "🏦 Мой баланс",
    btnRequisites: "💳 Реквизиты",
    btnStats: "📊 Статистика",
    btnReferrals: "👥 Рефералы",
    btnAppeals: "📝 Обращения",
    btnSupport: "🔧 Поддержка",
    btnLanguage: "🌐 Изменить язык",
    acceptedNotice: "✅ Добро пожаловать в Notcoin!\n\nВы успешно приняли правила пользования гарант-сервисом.\nТеперь вам доступны все функции безопасной торговли.",
    welcome:
      "Добро пожаловать 👋\n\n" +
      "💼 <b>Notcoin</b> - Мы специализированный сервис по обеспечению безопасности вне биржевых сделок.\n\n" +
      "✨ Автоматизированный алгоритм исполнения.\n" +
      "⚡ Скорость и автоматизация.\n" +
      "💳 Удобный и быстрый вывод средств.\n\n" +
      "• Комиссия сервиса: 1%\n" +
      "• Режим работы: 24/7\n" +
      "• Техническая поддержка: @{{SUPPORT_USERNAME}}\n" +
      "• Успешные сделки - @{{DEALS_CHANNEL}}\n" +
      "• Наш канал - @{{MAIN_CHANNEL}}\n\n" +
      "🛡 Выберите нужный раздел ниже:",
    terms:
      "⚠️ <b>ПРАВИЛА И УСЛОВИЯ СОГЛАШЕНИЯ ГАРАНТ БОТА NOTCOIN</b>\n\n" +
      "<i>Используя наш сервис Вы автоматически соглашаетесь с данными правилами.</i>\n\n" +
      "❗ <b>ВАЖНО:</b> Незнание правил не освобождает от ответственности!\n\n" +
      "🚫 <b>ЗАПРЕЩЕНО:</b>\n" +
      "• Казино, букмекерские конторы, ставки\n" +
      "• Рефунды в банках, мошенничество, вымогательство\n" +
      "• Сделки, нарушающие законы РФ и стран СНГ\n" +
      "• Обман участников сделки, двоеслов\n" +
      "• Использование украденных карт/аккаунтов\n\n" +
      "⚡ <b>НАКАЗАНИЯ:</b>\n" +
      "1-2 нарушение: Предупреждение + комиссия 10%\n" +
      "Повторное: Блокировка сделок или аккаунта\n" +
      "Тяжелые нарушения (14,15,16): Мгновенный бан + заморозка баланса\n\n" +
      "🔒 <b>ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ:</b>\n" +
      "Все данные зашифрованы. Мы не продаем и не spread'им вашу личную информацию.\n\n" +
      "💲 <b>ВОЗВРАТ СРЕДСТВ:</b>\n" +
      "Возможен только продавцу через меню сделки.\n\n" +
      "⚖️ <b>АРБИТРАЖ:</b>\n" +
      "При споре средства попадают в холд. Арбитр рассматривает дело в течение 24ч. Неявка = проигрыш.\n\n" +
      "Полная версия правил: <a href=\"{{RULES_URL}}\">читать здесь</a>",
    btnAccept: "✅ Принимаю условия",
    btnDecline: "Отклонить",
    declined:
      "❌ Вы отклонили условия. Для использования бота необходимо принять правила. Нажмите /start чтобы начать заново.",
    termsReadHere: "читать здесь",
    dealChooseCurrency: "Выберите валюту сделки:",
    btnCurrencyStars: "⭐ Звёзды",
    btnCurrencyTon: "⚫ TON",
    btnCurrencyGrn: "🇺🇦 Гривны",
    btnCurrencyRub: "🇷🇺 Рубли",
    btnBackToMenu: "🏦 Вернуться в меню",
  },
  en: {
    chooseLanguage: "🌐 Выберите язык / Choose language / اختر اللغة:",
    languageSet: "✅ Language successfully changed to English!",
    mainMenu: "🏠 Main Menu",
    btnNewDeal: "🛒 Create Deal",
    btnMyDeals: "📋 My Deals",
    btnBalance: "🏦 My Balance",
    btnRequisites: "💳 Requisites",
    btnStats: "📊 Statistics",
    btnReferrals: "👥 Referrals",
    btnAppeals: "📝 Appeals",
    btnSupport: "🔧 Support",
    btnLanguage: "🌐 Change Language",
    acceptedNotice: "✅ Welcome to Notcoin!\n\nYou have successfully accepted the escrow service rules.\nAll secure trading features are now available to you.",
    welcome:
      "Welcome 👋\n\n" +
      "💼 <b>Notcoin</b> - We are a specialized service for ensuring the security of OTC transactions.\n\n" +
      "✨ Automated execution algorithm.\n" +
      "⚡ Speed and automation.\n" +
      "💳 Convenient and fast withdrawal of funds.\n\n" +
      "• Service commission: 1%\n" +
      "• Working hours: 24/7\n" +
      "• Technical support: @{{SUPPORT_USERNAME}}\n" +
      "• Successful deals - @{{DEALS_CHANNEL}}\n" +
      "• Our channel - @{{MAIN_CHANNEL}}\n\n" +
      "🛡 Select the section you need below:",
    terms:
      "⚠️ <b>NOTCOIN ESCROW BOT TERMS AND CONDITIONS</b>\n\n" +
      "<i>By using our service you automatically agree to these rules.</i>\n\n" +
      "❗ <b>IMPORTANT:</b> Ignorance of the rules does not exempt from responsibility!\n\n" +
      "🚫 <b>PROHIBITED:</b>\n" +
      "• Casinos, bookmakers, betting\n" +
      "• Bank refunds, fraud, extortion\n" +
      "• Transactions violating laws of the RF and CIS countries\n" +
      "• Deceiving deal participants, double-dealing\n" +
      "• Using stolen cards/accounts\n\n" +
      "⚡ <b>PENALTIES:</b>\n" +
      "1-2 violations: Warning + 10% commission\n" +
      "Repeat: Deal or account block\n" +
      "Serious violations (14,15,16): Instant ban + balance freeze\n\n" +
      "🔒 <b>PRIVACY POLICY:</b>\n" +
      "All data is encrypted. We do not sell or spread your personal information.\n\n" +
      "💲 <b>REFUNDS:</b>\n" +
      "Only available to the seller via the deal menu.\n\n" +
      "⚖️ <b>ARBITRATION:</b>\n" +
      "In case of dispute, funds go on hold. Arbitrator reviews within 24h. No-show = loss.\n\n" +
      "Full rules: <a href=\"{{RULES_URL}}\">read here</a>",
    btnAccept: "✅ Accept terms",
    btnDecline: "Decline",
    declined:
      "❌ You declined the terms. You must accept the rules to use the bot. Press /start to begin again.",
    termsReadHere: "read here",
    dealChooseCurrency: "Choose deal currency:",
    btnCurrencyStars: "⭐ Stars",
    btnCurrencyTon: "⚫ TON",
    btnCurrencyGrn: "🇺🇦 UAH",
    btnCurrencyRub: "🇷🇺 RUB",
    btnBackToMenu: "🏦 Back to menu",
  },
  ar: {
    chooseLanguage: "🌐 Выберите язык / Choose language / اختر اللغة:",
    languageSet: "✅ تم تغيير اللغة بنجاح إلى العربية!",
    mainMenu: "🏠 القائمة الرئيسية",
    btnNewDeal: "🛒 إنشاء صفقة",
    btnMyDeals: "📋 صفقاتي",
    btnBalance: "🏦 رصيدي",
    btnRequisites: "💳 التفاصيل البنكية",
    btnStats: "📊 الإحصائيات",
    btnReferrals: "👥 الإحالات",
    btnAppeals: "📝 الاستئنافات",
    btnSupport: "🔧 الدعم",
    btnLanguage: "🌐 تغيير اللغة",
    acceptedNotice: "✅ مرحباً بك في Notcoin!\n\nلقد قبلت بنجاح قواعد خدمة الضمان.\nجميع ميزات التداول الآمن متاحة لك الآن.",
    welcome:
      "مرحباً 👋\n\n" +
      "💼 <b>Notcoin</b> - نحن خدمة متخصصة لضمان أمان المعاملات خارج البورصة.\n\n" +
      "✨ خوارزمية تنفيذ آلية.\n" +
      "⚡ السرعة والأتمتة.\n" +
      "💳 سحب مريح وسريع للأموال.\n\n" +
      "• عمولة الخدمة: 1%\n" +
      "• ساعات العمل: 24/7\n" +
      "• الدعم الفني: @{{SUPPORT_USERNAME}}\n" +
      "• الصفقات الناجحة - @{{DEALS_CHANNEL}}\n" +
      "• قناتنا - @{{MAIN_CHANNEL}}\n\n" +
      "🛡 اختر القسم المطلوب أدناه:",
    terms:
      "⚠️ <b>شروط وأحكام خدمة ضمان NOTCOIN</b>\n\n" +
      "<i>باستخدام خدمتنا، فإنك توافق تلقائياً على هذه القواعد.</i>\n\n" +
      "❗ <b>مهم:</b> الجهل بالقواعد لا يعفي من المسؤولية!\n\n" +
      "🚫 <b>محظور:</b>\n" +
      "• الكازينو والمراهنات والبيت\n" +
      "• استردادات البنوك والاحتيال والابتزاز\n" +
      "• المعاملات التي تنتهك قوانين روسيا ودول رابطة الدول المستقلة\n" +
      "• خداع المشاركين في الصفقة\n" +
      "• استخدام البطاقات/الحسابات المسروقة\n\n" +
      "⚡ <b>العقوبات:</b>\n" +
      "1-2 انتهاكات: تحذير + عمولة 10%\n" +
      "متكرر: حظر الصفقات أو الحساب\n" +
      "انتهاكات جسيمة: حظر فوري + تجميد الرصيد\n\n" +
      "🔒 <b>سياسة الخصوصية:</b>\n" +
      "جميع البيانات مشفرة. نحن لا نبيع معلوماتك الشخصية.\n\n" +
      "💲 <b>استرداد الأموال:</b>\n" +
      "متاح فقط للبائع عبر قائمة الصفقة.\n\n" +
      "⚖️ <b>التحكيم:</b>\n" +
      "في حالة النزاع، تُجمَّد الأموال. يراجع المحكم خلال 24 ساعة. عدم الحضور = خسارة.\n\n" +
      "القواعد الكاملة: <a href=\"{{RULES_URL}}\">اقرأ هنا</a>",
    btnAccept: "✅ أقبل الشروط",
    btnDecline: "رفض",
    declined:
      "❌ لقد رفضت الشروط. يجب قبول القواعد لاستخدام البوت. اضغط /start للبدء من جديد.",
    termsReadHere: "اقرأ هنا",
    dealChooseCurrency: "اختر عملة الصفقة:",
    btnCurrencyStars: "⭐ نجوم",
    btnCurrencyTon: "⚫ TON",
    btnCurrencyGrn: "🇺🇦 هريفنيا",
    btnCurrencyRub: "🇷🇺 روبل",
    btnBackToMenu: "🏦 العودة إلى القائمة",
  },
  zh: {
    chooseLanguage: "🌐 Выберите язык / Choose language / اختر اللغة:",
    languageSet: "✅ 语言已成功更改为中文！",
    mainMenu: "🏠 主菜单",
    btnNewDeal: "🛒 创建交易",
    btnMyDeals: "📋 我的交易",
    btnBalance: "🏦 我的余额",
    btnRequisites: "💳 银行信息",
    btnStats: "📊 统计数据",
    btnReferrals: "👥 推荐人",
    btnAppeals: "📝 申诉",
    btnSupport: "🔧 客服支持",
    btnLanguage: "🌐 更改语言",
    acceptedNotice: "✅ 欢迎来到 Notcoin！\n\n您已成功接受担保服务规则。\n所有安全交易功能现在可供您使用。",
    welcome:
      "欢迎 👋\n\n" +
      "💼 <b>Notcoin</b> - 我们是专业的场外交易安全保障服务。\n\n" +
      "✨ 自动化执行算法。\n" +
      "⚡ 速度与自动化。\n" +
      "💳 便捷快速的资金提取。\n\n" +
      "• 服务佣金：1%\n" +
      "• 工作时间：24/7\n" +
      "• 技术支持：@{{SUPPORT_USERNAME}}\n" +
      "• 成功交易 - @{{DEALS_CHANNEL}}\n" +
      "• 我们的频道 - @{{MAIN_CHANNEL}}\n\n" +
      "🛡 请在下方选择您需要的部分：",
    terms:
      "⚠️ <b>NOTCOIN 担保机器人条款与条件</b>\n\n" +
      "<i>使用我们的服务即表示您自动同意这些规则。</i>\n\n" +
      "❗ <b>重要：</b>不知道规则不能免除责任！\n\n" +
      "🚫 <b>禁止：</b>\n" +
      "• 赌场、博彩、投注\n" +
      "• 银行退款、欺诈、勒索\n" +
      "• 违反俄罗斯和独联体国家法律的交易\n" +
      "• 欺骗交易参与者\n" +
      "• 使用盗窃的银行卡/账户\n\n" +
      "⚡ <b>处罚：</b>\n" +
      "1-2次违规：警告 + 10%手续费\n" +
      "重复：锁定交易或账户\n" +
      "严重违规：立即封禁 + 冻结余额\n\n" +
      "🔒 <b>隐私政策：</b>\n" +
      "所有数据均已加密。我们不出售您的个人信息。\n\n" +
      "💲 <b>退款：</b>\n" +
      "仅可通过交易菜单退还给卖家。\n\n" +
      "⚖️ <b>仲裁：</b>\n" +
      "发生争议时，资金将被冻结。仲裁员在24小时内审查。未出现 = 败诉。\n\n" +
      "完整规则：<a href=\"{{RULES_URL}}\">点击阅读</a>",
    btnAccept: "✅ 接受条款",
    btnDecline: "拒绝",
    declined:
      "❌ 您拒绝了条款。使用机器人必须接受规则。按 /start 重新开始。",
    termsReadHere: "点击阅读",
    dealChooseCurrency: "选择交易货币：",
    btnCurrencyStars: "⭐ 星星",
    btnCurrencyTon: "⚫ TON",
    btnCurrencyGrn: "🇺🇦 格里夫纳",
    btnCurrencyRub: "🇷🇺 卢布",
    btnBackToMenu: "🏦 返回菜单",
  },
};
