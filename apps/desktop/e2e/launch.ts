import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { _electron as electron, type ElectronApplication } from "@playwright/test";

const APP_DIR = join(import.meta.dirname, "..");

export interface LaunchedApp {
  app: ElectronApplication;
  home: string;
  dispose(): Promise<void>;
}

/** The built app with a state folder of its own, so a test never touches this Mac's. */
export async function launchApp(): Promise<LaunchedApp> {
  const home = mkdtempSync(join(tmpdir(), "ferro-e2e-"));
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      (entry): entry is [string, string] =>
        entry[1] !== undefined && entry[0] !== "FERRO_DEV_SERVER_URL",
    ),
  );
  const app = await electron.launch({ args: [APP_DIR], env: { ...env, FERRO_HOME: home } });
  return {
    app,
    home,
    async dispose() {
      await app.close().catch(() => {});
      rmSync(home, { recursive: true, force: true });
    },
  };
}
