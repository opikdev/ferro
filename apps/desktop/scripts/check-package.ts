// Launches the packaged app with a throwaway home and proves it starts: main logs that it is
// ready, and quitting ends the process.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

const APP = join(import.meta.dirname, "..", "release", "mac-universal", "Ferro.app");
const BINARY = join(APP, "Contents", "MacOS", "Ferro");
// Right after a build, macOS assesses the new unsigned binaries before the app can start:
// seconds usually, minutes at worst. Later launches are ready in well under a second.
const READY_TIMEOUT_MS = 90_000;
const EXIT_TIMEOUT_MS = 5_000;
const POLL_MS = 100;

const LogLine = z.object({ message: z.string(), packaged: z.boolean().optional() });

const readLog = (path: string) =>
  existsSync(path)
    ? readFileSync(path, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => LogLine.parse(JSON.parse(line)))
    : [];

async function until<T>(what: string, timeoutMs: number, probe: () => T | undefined): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = probe();
    if (value !== undefined) return value;
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
    // oxlint-disable-next-line no-await-in-loop -- polling is sequential by nature
    await sleep(POLL_MS);
  }
}

if (!existsSync(BINARY)) throw new Error(`no packaged app at ${APP}; run pnpm package first`);
const home = mkdtempSync(join(tmpdir(), "ferro-package-"));
const app = spawn(BINARY, [], { env: { ...process.env, FERRO_HOME: home }, stdio: "ignore" });

try {
  const ready = await until("the app to be ready", READY_TIMEOUT_MS, () =>
    readLog(join(home, "logs", "main.log")).find((line) => line.message === "ready"),
  );
  if (!ready.packaged) throw new Error("the app did not run as a packaged build");
  app.kill("SIGTERM");
  await until("the app to quit", EXIT_TIMEOUT_MS, () => (app.exitCode === null ? undefined : true));
  console.log("packaged app: ready, clean quit");
} finally {
  if (app.exitCode === null) app.kill("SIGKILL");
  rmSync(home, { recursive: true, force: true });
}
