// Builds "Ferro Agents.app", the helper the daemon runs in, once per Mac architecture: Node's own
// release binary with the bundled daemon beside it. electron-builder puts each in the DMG of its
// architecture. Node comes from nodejs.org at the version in .node-version, checked against the
// release's published SHA-256.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

const APP_DIR = join(import.meta.dirname, "..");
const NODE_VERSION = readFileSync(join(APP_DIR, "..", "..", ".node-version"), "utf8").trim();
const ARCHES = ["arm64", "x64"] as const;
const RELEASE_URL = `https://nodejs.org/dist/v${NODE_VERSION}`;
const CACHE = join(APP_DIR, ".cache", `node-${NODE_VERSION}`);
const OUT = join(APP_DIR, "dist-helper");
/** Named as electron-builder's ${arch} names them, which the extraFiles rule relies on. */
const helperContents = (arch: (typeof ARCHES)[number]) =>
  join(OUT, arch, "Ferro Agents.app", "Contents");
const DAEMON = join(APP_DIR, "dist-electron", "daemon.mjs");
const MINIMUM_MACOS = "13.0";

const { version } = z
  .object({ version: z.string() })
  .parse(JSON.parse(readFileSync(join(APP_DIR, "package.json"), "utf8")));

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
  return Buffer.from(await response.arrayBuffer());
}

/**
 * Node's binary for one architecture. The release archive is cached, and checked against the
 * published checksum every build, so a cached file is never trusted on its own say-so.
 */
async function nodeFor(arch: (typeof ARCHES)[number], sums: string): Promise<string> {
  const name = `node-v${NODE_VERSION}-darwin-${arch}`;
  const dir = join(CACHE, arch);
  const tarball = join(dir, `${name}.tar.gz`);
  mkdirSync(dir, { recursive: true });
  if (!existsSync(tarball)) writeFileSync(tarball, await download(`${RELEASE_URL}/${name}.tar.gz`));
  const expected = sums
    .split("\n")
    .find((line) => line.endsWith(`  ${name}.tar.gz`))
    ?.split(" ")[0];
  const actual = createHash("sha256").update(readFileSync(tarball)).digest("hex");
  if (!expected || expected !== actual) {
    rmSync(tarball);
    throw new Error(`${name}.tar.gz failed its checksum; run again to download it afresh`);
  }
  execFileSync("tar", ["-xzf", tarball, "-C", dir, "--strip-components", "2", `${name}/bin/node`]);
  return join(dir, "node");
}

const plist = (entries: Record<string, string | boolean>) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    "<dict>",
    ...Object.entries(entries).flatMap(([key, value]) => [
      `  <key>${key}</key>`,
      typeof value === "boolean" ? `  <${value}/>` : `  <string>${value}</string>`,
    ]),
    "</dict>",
    "</plist>",
    "",
  ].join("\n");

if (!existsSync(DAEMON)) throw new Error("no daemon bundle; run pnpm build first");
const sums = (await download(`${RELEASE_URL}/SHASUMS256.txt`)).toString("utf8");
const binaries = await Promise.all(ARCHES.map((arch) => nodeFor(arch, sums)));

rmSync(OUT, { recursive: true, force: true });
for (const [index, arch] of ARCHES.entries()) {
  const contents = helperContents(arch);
  mkdirSync(join(contents, "MacOS"), { recursive: true });
  mkdirSync(join(contents, "Resources"), { recursive: true });
  copyFileSync(binaries[index] ?? "", join(contents, "MacOS", "Ferro Agents"));
  copyFileSync(DAEMON, join(contents, "Resources", "daemon.mjs"));
  writeFileSync(
    join(contents, "Info.plist"),
    plist({
      CFBundleExecutable: "Ferro Agents",
      CFBundleIdentifier: "dev.opik.ferro.agents",
      CFBundleName: "Ferro Agents",
      CFBundlePackageType: "APPL",
      // macOS wants plain numbers here; the prerelease part lives in the full version below.
      CFBundleShortVersionString: version.split("-")[0] ?? version,
      CFBundleVersion: version,
      LSMinimumSystemVersion: MINIMUM_MACOS,
      // A background helper: no Dock icon, no menu bar.
      LSUIElement: true,
    }),
  );
}
console.log(`built Ferro Agents.app for ${ARCHES.join(" and ")} with Node ${NODE_VERSION}`);
