import { chmod, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import type { Health } from "@ferro/protocol/health";
import { lockPath, logsDir, runDir, socketPath } from "@ferro/protocol/paths";

import { acquireStateLock } from "./lock.ts";
import { createLogger } from "./log.ts";
import { createRouter } from "./router.ts";
import { startServer, type DaemonServer } from "./server.ts";

/**
 * With no app connected and nothing working, the daemon has no reason to stay; it waits this long
 * first, so an app that quits and opens again finds it still there.
 */
const IDLE_EXIT_MS = 60_000;
const SHUTDOWN_DEADLINE_MS = 2_000;
const EXIT_FAILED = 1;
const EXIT_LOCKED = 3;
const PRIVATE_DIR_MODE = 0o700;

const { values } = parseArgs({
  options: { home: { type: "string" }, build: { type: "string" } },
  strict: true,
});
const home = values.home;
const buildId = values.build;
if (!home || !buildId) {
  process.stderr.write("usage: ferrod --home <state folder> --build <build id>\n");
  process.exit(EXIT_FAILED);
}

for (const dir of [home, runDir(home), logsDir(home)]) {
  // oxlint-disable-next-line no-await-in-loop -- each folder sits inside the one before it
  await mkdir(dir, { recursive: true, mode: PRIVATE_DIR_MODE });
  // oxlint-disable-next-line no-await-in-loop -- as above
  await chmod(dir, PRIVATE_DIR_MODE);
}
const log = createLogger(join(logsDir(home), "daemon.log"), {
  process: "daemon",
  pid: process.pid,
});

const lock = await acquireStateLock(lockPath(home));
if (!lock) {
  log.error("another daemon owns this state folder", { home });
  process.exit(EXIT_LOCKED);
}

const startedAt = new Date().toISOString();
// Nothing runs in the daemon yet; threads will make it busy.
const busy = () => false;
const health = (): Health => ({ pid: process.pid, startedAt, buildId, busy: busy() });

let server: DaemonServer | undefined;
let stopping = false;
let idleTimer: NodeJS.Timeout | undefined;

async function stop(reason: string) {
  if (stopping) return;
  stopping = true;
  log.info("stopping", { reason });
  setTimeout(() => process.exit(EXIT_FAILED), SHUTDOWN_DEADLINE_MS).unref();
  await server?.close();
  lock?.release();
  process.exit(0);
}

const watchIdle = (clients: number) => {
  clearTimeout(idleTimer);
  if (clients === 0 && !busy()) {
    idleTimer = setTimeout(() => void stop("idle"), IDLE_EXIT_MS);
  }
};

try {
  server = await startServer({
    socketPath: socketPath(home),
    router: createRouter({ "daemon.health": health }),
    health,
    log,
    onShutdown: () => void stop("asked"),
    onClients: watchIdle,
  });
} catch (error) {
  log.error("start failed", { error });
  process.exit(EXIT_FAILED);
}
watchIdle(0);
log.info("started", { home, buildId, node: process.version, runtime: process.execPath });

process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("SIGINT", () => void stop("SIGINT"));
