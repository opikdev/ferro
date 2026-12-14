import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

import { app } from "electron";

const HELPER_APP = "Ferro Agents.app";
const HELPER_EXECUTABLE = "Ferro Agents";
const DAEMON_BUNDLE = "daemon.mjs";
const BUILD_HASH_LENGTH = 12;

/** What starts the daemon: a Node runtime, the bundled daemon, and which build that is. */
export interface DaemonRuntime {
  node: string;
  entry: string;
  buildId: string;
}

const helpersDir = (home: string) => join(home, "helpers");

async function buildIdOf(entry: string) {
  const hash = createHash("sha256")
    .update(await readFile(entry))
    .digest("hex");
  return `${app.getVersion()}-${hash.slice(0, BUILD_HASH_LENGTH)}`;
}

/**
 * A packaged daemon runs from a copy of the helper app in the state folder: an update replaces
 * Ferro.app while the daemon may still be running from it. ditto keeps the code signature.
 */
async function copyHelper(home: string, buildId: string): Promise<string> {
  const target = join(helpersDir(home), buildId, HELPER_APP);
  if (existsSync(target)) return target;
  const staging = `${target}.partial`;
  await rm(staging, { recursive: true, force: true });
  await mkdir(join(helpersDir(home), buildId), { recursive: true });
  const source = join(process.resourcesPath, "..", "Helpers", HELPER_APP);
  await promisify(execFile)("/usr/bin/ditto", [source, staging]);
  await rename(staging, target);
  return target;
}

export async function resolveRuntime(home: string): Promise<DaemonRuntime> {
  if (!app.isPackaged) {
    // Tests point this at a daemon that fails on purpose; a packaged app never reads it.
    const entry = process.env["FERRO_DAEMON_ENTRY"] ?? join(import.meta.dirname, DAEMON_BUNDLE);
    // Development uses the Node on PATH, which .node-version pins to the one the helper ships.
    return { node: process.env["FERRO_NODE"] ?? "node", entry, buildId: await buildIdOf(entry) };
  }
  const bundled = join(process.resourcesPath, "..", "Helpers", HELPER_APP);
  const buildId = await buildIdOf(join(bundled, "Contents", "Resources", DAEMON_BUNDLE));
  const helper = await copyHelper(home, buildId);
  return {
    node: join(helper, "Contents", "MacOS", HELPER_EXECUTABLE),
    entry: join(helper, "Contents", "Resources", DAEMON_BUNDLE),
    buildId,
  };
}

/** Removes helper copies of earlier builds once this build's daemon is the one running. */
export async function pruneHelpers(home: string, keep: string) {
  const dir = helpersDir(home);
  if (!existsSync(dir)) return;
  const builds = await readdir(dir);
  await Promise.all(
    builds
      .filter((build) => build !== keep)
      .map((build) => rm(join(dir, build), { recursive: true, force: true })),
  );
}
