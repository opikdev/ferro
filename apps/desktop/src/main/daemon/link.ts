import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { closeSync, existsSync, openSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import type { Logger } from "@ferro/daemon/log";
import { logsDir, MAX_SOCKET_PATH_BYTES, socketPath } from "@ferro/protocol/paths";
import { PROTOCOL_VERSION } from "@ferro/protocol/wire";
import { app } from "electron";

import type { DaemonStatus } from "../../shared/bridge.ts";
import { connectDaemon, isNotRunning, type DaemonClient } from "./client.ts";
import { pruneHelpers, resolveRuntime, type DaemonRuntime } from "./runtime.ts";

/** A cold start of the helper is well under a second; macOS checking a new build takes longer. */
const START_TIMEOUT_MS = 20_000;
const STOP_TIMEOUT_MS = 5_000;
const POLL_MS = 100;
/** Losing the daemon this often in a row means something keeps killing it; stop and say so. */
const MAX_RECONNECTS = 3;
const RECONNECTS_RESET_MS = 60_000;
const OUTPUT_TAIL_LINES = 20;
const PRIVATE_FILE_MODE = 0o600;

class StartFailure extends Error {}

const outputFile = (home: string) => join(logsDir(home), "daemon.out");

/** The end of what the daemon printed, which is where a crash says why. */
function outputTail(home: string) {
  const file = outputFile(home);
  if (!existsSync(file)) return "";
  return readFileSync(file, "utf8").trimEnd().split("\n").slice(-OUTPUT_TAIL_LINES).join("\n");
}

async function tryConnect(path: string): Promise<DaemonClient | undefined> {
  try {
    return await connectDaemon(path);
  } catch (error) {
    if (isNotRunning(error)) return undefined;
    throw error;
  }
}

/**
 * Keeps the app connected to its daemon. The daemon runs on its own, detached, so threads keep
 * working after the app quits; on launch the app finds it, or starts one, or replaces one from
 * another build once nothing in it is working.
 */
export class DaemonLink extends EventEmitter<{ change: [DaemonStatus] }> {
  #home: string;
  #log: Logger;
  #status: DaemonStatus = { kind: "starting" };
  #client: DaemonClient | undefined;
  #reconnects = 0;
  #lastLoss = 0;

  constructor(home: string, log: Logger) {
    super();
    this.#home = home;
    this.#log = log;
  }

  get status() {
    return this.#status;
  }

  start() {
    void this.#run();
  }

  /** The person's Try again: only from a failure, so a second click changes nothing. */
  retry() {
    if (this.#status.kind !== "failed") return;
    this.#reconnects = 0;
    this.start();
  }

  #set(status: DaemonStatus) {
    this.#status = status;
    this.emit("change", status);
  }

  async #run() {
    this.#set({ kind: "starting" });
    try {
      const client = await this.#connectOrStart();
      this.#client = client;
      const { health } = client.welcome;
      this.#log.info("daemon ready", { pid: health.pid, buildId: health.buildId });
      this.#set({ kind: "ready" });
      void pruneHelpers(this.#home, health.buildId).catch((error: unknown) =>
        this.#log.warn("couldn't remove old helpers", { error }),
      );
      void client.closed.then(() => this.#lost(client));
    } catch (error) {
      this.#log.error("daemon failed", { error });
      this.#set({ kind: "failed", details: this.#details(error) });
    }
  }

  #lost(client: DaemonClient) {
    if (this.#client !== client) return;
    this.#client = undefined;
    const now = Date.now();
    if (now - this.#lastLoss > RECONNECTS_RESET_MS) this.#reconnects = 0;
    this.#lastLoss = now;
    this.#reconnects += 1;
    this.#log.warn("lost the daemon", { reconnects: this.#reconnects });
    if (this.#reconnects > MAX_RECONNECTS) {
      this.#set({
        kind: "failed",
        details: this.#details(new StartFailure("It keeps stopping on its own.")),
      });
      return;
    }
    void this.#run();
  }

  async #connectOrStart(): Promise<DaemonClient> {
    const path = socketPath(this.#home);
    if (Buffer.byteLength(path) > MAX_SOCKET_PATH_BYTES) {
      throw new StartFailure(`Its state folder's path is too long for macOS: ${this.#home}`);
    }
    const runtime = await resolveRuntime(this.#home);
    const existing = await tryConnect(path);
    if (existing) {
      const { health, protocolVersion } = existing.welcome;
      const sameProtocol = protocolVersion === PROTOCOL_VERSION;
      if (health.buildId === runtime.buildId && sameProtocol) return existing;
      if (health.busy && sameProtocol) {
        this.#log.info("keeping a busy daemon from another build", { buildId: health.buildId });
        return existing;
      }
      if (health.busy) {
        existing.close();
        throw new StartFailure(
          "An earlier version of Ferro is still finishing work in the background. Try again once it's done.",
        );
      }
      this.#log.info("replacing the daemon", { from: health.buildId, to: runtime.buildId });
      await existing.shutdown();
      await this.#waitUntilGone(path);
    }
    return this.#spawn(runtime, path);
  }

  async #waitUntilGone(path: string) {
    const deadline = Date.now() + STOP_TIMEOUT_MS;
    for (;;) {
      // oxlint-disable-next-line no-await-in-loop -- polling, one check at a time
      const client = await tryConnect(path);
      if (!client) return;
      client.close();
      if (Date.now() > deadline) throw new StartFailure("The earlier one didn't stop.");
      // oxlint-disable-next-line no-await-in-loop -- as above
      await sleep(POLL_MS);
    }
  }

  async #spawn(runtime: DaemonRuntime, path: string): Promise<DaemonClient> {
    const output = openSync(outputFile(this.#home), "a", PRIVATE_FILE_MODE);
    const env = Object.fromEntries(
      Object.entries(process.env).filter(
        (entry): entry is [string, string] =>
          entry[1] !== undefined && !entry[0].startsWith("ELECTRON_"),
      ),
    );
    const child = spawn(
      runtime.node,
      [runtime.entry, "--home", this.#home, "--build", runtime.buildId],
      // Detached and unreferenced: its own process group, so it outlives the app.
      { cwd: this.#home, detached: true, stdio: ["ignore", output, output], env },
    );
    closeSync(output);
    child.unref();
    let ended: string | undefined;
    child.once("error", (error) => {
      ended = `It couldn't be run: ${error.message}`;
    });
    child.once("exit", (code, signal) => {
      ended = signal ? `It was stopped by ${signal}.` : `It stopped with code ${code}.`;
    });
    this.#log.info("started the daemon", { pid: child.pid, node: runtime.node });

    const deadline = Date.now() + START_TIMEOUT_MS;
    for (;;) {
      if (ended) throw new StartFailure(ended);
      // oxlint-disable-next-line no-await-in-loop -- polling, one check at a time
      const client = await tryConnect(path);
      if (client) return client;
      if (Date.now() > deadline) {
        child.kill();
        throw new StartFailure(`It didn't start within ${START_TIMEOUT_MS / 1000} seconds.`);
      }
      // oxlint-disable-next-line no-await-in-loop -- as above
      await sleep(POLL_MS);
    }
  }

  /** What Copy details puts on the clipboard: enough to tell what went wrong in a bug report. */
  #details(error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    const tail = outputTail(this.#home);
    return [
      `Ferro ${app.getVersion()} couldn't start its background service.`,
      reason,
      ...(tail ? ["", "Its last output:", tail] : []),
    ].join("\n");
  }
}
