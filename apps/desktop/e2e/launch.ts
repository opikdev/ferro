import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { _electron as electron, type ElectronApplication } from "@playwright/test";

const APP_DIR = join(import.meta.dirname, "..");
const DAEMON_STOP_MS = 5_000;
const POLL_MS = 50;

export interface LaunchedApp {
  app: ElectronApplication;
  home: string;
  /** Quits the app and, unless asked to keep it, the daemon and the state folder too. */
  dispose(options?: { keepHome?: boolean }): Promise<void>;
}

const isAlive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** The daemon's pid from its lock, while that process is alive. */
export function daemonPid(home: string): number | undefined {
  const lock = join(home, "run", "ferrod.lock");
  if (!existsSync(lock)) return undefined;
  const pid = Number.parseInt(readFileSync(lock, "utf8"), 10);
  return Number.isInteger(pid) && isAlive(pid) ? pid : undefined;
}

/** The daemon outlives the app by design, so every test stops the one it started. */
export async function stopDaemon(home: string) {
  const pid = daemonPid(home);
  if (pid === undefined) return;
  process.kill(pid, "SIGTERM");
  const deadline = Date.now() + DAEMON_STOP_MS;
  while (isAlive(pid) && Date.now() < deadline) {
    // oxlint-disable-next-line no-await-in-loop -- polling, one check at a time
    await sleep(POLL_MS);
  }
  if (isAlive(pid)) process.kill(pid, "SIGKILL");
}

/** The built app with a state folder of its own, so a test never touches this Mac's. */
export async function launchApp(
  options: { home?: string; env?: Record<string, string> } = {},
): Promise<LaunchedApp> {
  const home = options.home ?? mkdtempSync(join(tmpdir(), "ferro-e2e-"));
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      (entry): entry is [string, string] =>
        entry[1] !== undefined && entry[0] !== "FERRO_DEV_SERVER_URL",
    ),
  );
  const app = await electron.launch({
    args: [APP_DIR],
    env: { ...env, ...options.env, FERRO_HOME: home },
  });
  return {
    app,
    home,
    async dispose({ keepHome = false } = {}) {
      await app.close().catch(() => {});
      if (keepHome) return;
      await stopDaemon(home);
      rmSync(home, { recursive: true, force: true });
    },
  };
}
