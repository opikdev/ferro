// Launches the packaged app with a throwaway home and proves it starts: main logs that it is
// ready, the daemon runs from its helper app, quitting ends the app and leaves the daemon running.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

// electron-builder's folder for this Mac's architecture; Intel's has no suffix.
const OUT_DIR = process.arch === "arm64" ? "mac-arm64" : "mac";
const APP = join(import.meta.dirname, "..", "release", OUT_DIR, "Ferro.app");
const BINARY = join(APP, "Contents", "MacOS", "Ferro");
// Right after a build, macOS assesses the new unsigned binaries before the app can start:
// seconds usually, minutes at worst. Later launches are ready in well under a second.
const READY_TIMEOUT_MS = 90_000;
const EXIT_TIMEOUT_MS = 5_000;
const POLL_MS = 100;

const LogLine = z.object({
  message: z.string(),
  packaged: z.boolean().optional(),
  runtime: z.string().optional(),
});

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
/** The packaged daemon runs from the helper copied into the state folder. */
const HELPER_COPY = join(home, "helpers");

const isAlive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

function daemonPid() {
  const lock = join(home, "run", "ferrod.lock");
  if (!existsSync(lock)) return undefined;
  const pid = Number.parseInt(readFileSync(lock, "utf8"), 10);
  return Number.isInteger(pid) && isAlive(pid) ? pid : undefined;
}
const app = spawn(BINARY, [], { env: { ...process.env, FERRO_HOME: home }, stdio: "ignore" });

try {
  const ready = await until("the app to be ready", READY_TIMEOUT_MS, () =>
    readLog(join(home, "logs", "main.log")).find((line) => line.message === "ready"),
  );
  if (!ready.packaged) throw new Error("the app did not run as a packaged build");
  const started = await until("the daemon to start", READY_TIMEOUT_MS, () =>
    readLog(join(home, "logs", "daemon.log")).find((line) => line.message === "started"),
  );
  if (!started.runtime?.includes(HELPER_COPY)) {
    throw new Error(`the daemon ran on ${started.runtime}, not the helper's copy`);
  }
  app.kill("SIGTERM");
  await until("the app to quit", EXIT_TIMEOUT_MS, () => (app.exitCode === null ? undefined : true));
  if (daemonPid() === undefined) throw new Error("the daemon stopped with the app");
  console.log("packaged app: ready, daemon from its helper, clean quit, daemon kept running");
} finally {
  if (app.exitCode === null) app.kill("SIGKILL");
  const pid = daemonPid();
  if (pid !== undefined) process.kill(pid, "SIGTERM");
  rmSync(home, { recursive: true, force: true });
}
