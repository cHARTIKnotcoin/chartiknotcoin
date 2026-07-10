/**
 * Automated fake-deal channel poster.
 * Sends "Deal successfully completed" messages to the configured channel
 * during the active window (23:59–10:00 Moscow time, UTC+3).
 * Rate: randomised — usually 4-6 msgs/min, sometimes 1-2 or 0.
 */

import type { Bot } from "grammy";
import { logger } from "../lib/logger";
import { cfg, persist } from "./persist";

// ── Configurable channel ──────────────────────────────────────────────────────

let posterChannel = cfg.posterChannel ?? "NotCoinXTransactions";
let posterEnabled = cfg.posterEnabled ?? true;

export function getPosterChannel(): string { return posterChannel; }
export function setPosterChannel(ch: string) {
  posterChannel = ch.replace(/^@/, "");
  persist({ posterChannel });
}
export function isPosterEnabled(): boolean { return posterEnabled; }
export function setPosterEnabled(v: boolean) {
  posterEnabled = v;
  persist({ posterEnabled: v });
}

// ── Time window helpers ───────────────────────────────────────────────────────

const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000; // UTC+3

function moscowNow(): Date {
  return new Date(Date.now() + MOSCOW_OFFSET_MS);
}

/** Returns true always — poster runs 24/7 */
function isActiveWindow(): boolean {
  return true;
}

// ── Random data generators ────────────────────────────────────────────────────

const ID_PREFIXES = ["NTC", "NC", "TON", "OP", "DEAL", "NTC", "NC", "TON"];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDealId(): string {
  const prefix = ID_PREFIXES[randomInt(0, ID_PREFIXES.length - 1)]!;
  const num    = randomInt(1000000, 9999999);
  return `#${prefix}-${num}`;
}

type Currency = "usd" | "usdt" | "ton" | "rub";

function randomAmount(): { text: string; currency: Currency } {
  // Most deals are small/modest; only rarely a bigger one.
  const small = Math.random() < 0.65; // 65% of deals are small

  const pick = Math.random();
  if (pick < 0.30) {
    // USD
    const whole = small ? randomInt(3, 120) : randomInt(120, 800);
    const cents = randomInt(0, 99).toString().padStart(2, "0");
    const formatted = whole >= 1000
      ? `${Math.floor(whole / 1000)} ${(whole % 1000).toString().padStart(3, "0")}.${cents}`
      : `${whole}.${cents}`;
    return { text: `${formatted}`, currency: "usd" };
  } else if (pick < 0.55) {
    // USDT
    const val = small
      ? (randomInt(2, 100) + Math.random()).toFixed(2)
      : (randomInt(100, 600) + Math.random()).toFixed(2);
    return { text: `${val} USDT`, currency: "usdt" };
  } else if (pick < 0.80) {
    // TON
    const val = small
      ? (randomInt(1, 40) + Math.random()).toFixed(2)
      : (randomInt(40, 150) + Math.random()).toFixed(2);
    return { text: `${val} TON`, currency: "ton" };
  } else {
    // RUB
    const val = small ? randomInt(300, 8000) : randomInt(8000, 40000);
    const formatted = val >= 10000
      ? `${Math.floor(val / 1000)} ${(val % 1000).toString().padStart(3, "0")}`
      : val.toString();
    return { text: `${formatted} ₽`, currency: "rub" };
  }
}

const ITEM_TYPES = [
  (n: number) => `${n} NFT`,
  (n: number) => `${n} NFT usernames`,
  (n: number) => `${n} TG account${n > 1 ? "s" : ""}`,
  (n: number) => `${n} gaming account${n > 1 ? "s" : ""}`,
  (n: number) => `${n} Telegram account${n > 1 ? "s" : ""}`,
  (n: number) => `${n} crypto account${n > 1 ? "s" : ""}`,
  (n: number) => `${n} NFT`,
  (n: number) => `${n} NFT`,
];

function randomItem(): string {
  const gen = ITEM_TYPES[randomInt(0, ITEM_TYPES.length - 1)]!;
  return gen(randomInt(1, 15));
}

// Two visual variants matching the screenshots
function buildMessage(): string {
  const id     = randomDealId();
  const amount = randomAmount();
  const item   = randomItem();

  if (Math.random() < 0.5) {
    // Variant A (arrow header)
    return (
      `➡️ <b>Deal successfully completed</b>\n\n` +
      `📦 <b>Deal ID:</b> <code>${id}</code>\n` +
      `💰 <b>Amount:</b> ${amount.text}\n\n` +
      `Ⓐ ${item}\n\n` +
      `🍓 <i>Thanks for using Notcoin!</i>`
    );
  } else {
    // Variant B (coin header)
    return (
      `🪙 <b>Deal successfully completed</b>\n\n` +
      `📦 <b>Deal ID:</b> <code>${id}</code>\n` +
      `💰 <b>Amount:</b> ${amount.text}\n\n` +
      `Ⓐ ${item}\n\n` +
      `🍓 <i>Thanks for using Notcoin!</i>`
    );
  }
}

// ── Message count per minute ──────────────────────────────────────────────────

function randomMsgCount(): number {
  const now = moscowNow();
  // Once every 60 minutes (top of the hour) — just 1 deal, regardless of time of day
  if (now.getUTCMinutes() === 0) return 1;

  const h = now.getUTCHours();
  // Night 23:59–10:00 MSK → 1-3 msgs/min
  const isNight = h < 10 || h === 23;
  if (isNight) return randomInt(1, 3);
  // Day 10:00–23:59 MSK → 2-4 msgs/min, weighted toward 2-3 (4 is rarer)
  const r = Math.random();
  if (r < 0.45) return 2;
  if (r < 0.80) return 3;
  return 4;
}

// ── Scheduler ─────────────────────────────────────────────────────────────────

let intervalHandle: ReturnType<typeof setInterval> | null = null;

async function tick(bot: Bot): Promise<void> {
  if (!posterEnabled || !isActiveWindow()) return;

  const count = randomMsgCount();
  if (count === 0) return;

  // Spread messages evenly across the minute (up to 55 seconds)
  const gapMs = Math.floor((55_000) / count);

  for (let i = 0; i < count; i++) {
    // Stagger each send within the minute
    const delay = i * gapMs + randomInt(0, Math.min(gapMs - 100, 3000));
    setTimeout(async () => {
      try {
        await bot.api.sendMessage(`@${posterChannel}`, buildMessage(), {
          parse_mode: "HTML",
        });
        logger.info({ channel: posterChannel }, "Channel poster: message sent");
      } catch (err) {
        logger.warn({ err, channel: posterChannel }, "Channel poster send failed");
      }
    }, delay);
  }
}

export function startChannelPoster(bot: Bot): void {
  if (intervalHandle) return; // already running
  // Fire once immediately (may be silent if outside window)
  tick(bot).catch((e) => logger.error({ e }, "channel poster tick error"));
  // Then fire every 60 seconds
  intervalHandle = setInterval(() => {
    tick(bot).catch((e) => logger.error({ e }, "channel poster tick error"));
  }, 60_000);
  logger.info({ channel: posterChannel }, "Channel poster started");
}

export function stopChannelPoster(): void {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
    logger.info("Channel poster stopped");
  }
}
