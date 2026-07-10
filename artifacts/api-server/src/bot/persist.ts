/**
 * Lightweight JSON-file persistence for bot config.
 * Saves to <project-root>/data/bot-config.json so values survive restarts.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const DATA_DIR  = join(process.cwd(), "data");
const CFG_FILE  = join(DATA_DIR, "bot-config.json");

export interface PersistedConfig {
  supportUsername?: string;
  dealsChannel?:    string;
  mainChannel?:     string;
  posterChannel?:   string;
  posterEnabled?:   boolean;
}

function load(): PersistedConfig {
  try {
    if (existsSync(CFG_FILE)) {
      return JSON.parse(readFileSync(CFG_FILE, "utf-8")) as PersistedConfig;
    }
  } catch { /* first run or corrupted — use defaults */ }
  return {};
}

/** Current persisted values, loaded once at startup. */
export const cfg = load();

/** Merge a patch into the persisted config and flush to disk. */
export function persist(patch: Partial<PersistedConfig>): void {
  Object.assign(cfg, patch);
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(CFG_FILE, JSON.stringify(cfg, null, 2), "utf-8");
  } catch { /* non-fatal */ }
}
