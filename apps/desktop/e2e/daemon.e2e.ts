import {
  copyFileSync,
  appendFileSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "@playwright/test";
import { z } from "zod";

import { daemonPid, launchApp, stopDaemon } from "./launch.ts";

const START_TIMEOUT_MS = 20_000;

const LogLine = z.object({ message: z.string() });

const daemonLog = (home: string) =>
  readFileSync(join(home, "logs", "daemon.log"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => LogLine.parse(JSON.parse(line)).message);

test("starts the daemon, then setup", async () => {
  const launched = await launchApp();
  try {
    const page = await launched.app.firstWindow();
    await expect(page.locator('main[data-screen="onboarding"]')).toBeAttached({
      timeout: START_TIMEOUT_MS,
    });
    expect(daemonPid(launched.home)).toBeDefined();
  } finally {
    await launched.dispose();
  }
});

test("keeps the daemon running after quit and reconnects on the next launch", async () => {
  const first = await launchApp();
  const { home } = first;
  try {
    const page = await first.app.firstWindow();
    await expect(page.locator('main[data-screen="onboarding"]')).toBeAttached({
      timeout: START_TIMEOUT_MS,
    });
    const pid = daemonPid(home);
    await first.dispose({ keepHome: true });
    expect(daemonPid(home)).toBe(pid);

    const second = await launchApp({ home });
    const again = await second.app.firstWindow();
    await expect(again.locator('main[data-screen="onboarding"]')).toBeAttached({
      timeout: START_TIMEOUT_MS,
    });
    expect(daemonPid(home)).toBe(pid);
    expect(daemonLog(home).filter((message) => message === "started")).toHaveLength(1);
    expect(daemonLog(home).filter((message) => message === "client connected")).toHaveLength(2);
    await second.dispose({ keepHome: true });
  } finally {
    await stopDaemon(home);
    rmSync(home, { recursive: true, force: true });
  }
});

test("replaces an idle daemon from another build", async () => {
  // The same daemon with one more byte is, by its hash, a different build.
  const scripts = mkdtempSync(join(tmpdir(), "ferro-e2e-daemon-"));
  const older = join(scripts, "daemon.mjs");
  copyFileSync(join(import.meta.dirname, "..", "dist-electron", "daemon.mjs"), older);
  appendFileSync(older, "\n");
  const first = await launchApp({ env: { FERRO_DAEMON_ENTRY: older } });
  const { home } = first;
  try {
    const page = await first.app.firstWindow();
    await expect(page.locator('main[data-screen="onboarding"]')).toBeAttached({
      timeout: START_TIMEOUT_MS,
    });
    const olderPid = daemonPid(home);
    await first.dispose({ keepHome: true });

    const second = await launchApp({ home });
    const again = await second.app.firstWindow();
    await expect(again.locator('main[data-screen="onboarding"]')).toBeAttached({
      timeout: START_TIMEOUT_MS,
    });
    expect(daemonPid(home)).not.toBe(olderPid);
    expect(daemonLog(home).filter((message) => message === "started")).toHaveLength(2);
    expect(daemonLog(home)).toContain("shutdown requested");
    await second.dispose({ keepHome: true });
  } finally {
    await stopDaemon(home);
    rmSync(home, { recursive: true, force: true });
    rmSync(scripts, { recursive: true, force: true });
  }
});

test("says Ferro couldn't start when the daemon fails, with its output in the details", async () => {
  const scripts = mkdtempSync(join(tmpdir(), "ferro-e2e-daemon-"));
  const broken = join(scripts, "broken-daemon.mjs");
  writeFileSync(broken, 'process.stderr.write("cannot open the database\\n");\nprocess.exit(1);\n');
  const launched = await launchApp({ env: { FERRO_DAEMON_ENTRY: broken } });
  try {
    const page = await launched.app.firstWindow();
    await expect(page.getByRole("heading", { name: "Ferro couldn't start" })).toBeVisible({
      timeout: START_TIMEOUT_MS,
    });
    const output = readFileSync(join(launched.home, "logs", "daemon.out"), "utf8");
    expect(output).toContain("cannot open the database");
  } finally {
    await launched.dispose();
    rmSync(scripts, { recursive: true, force: true });
  }
});
