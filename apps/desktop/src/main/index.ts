import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { createLogger } from "@ferro/daemon/log";
import { app, nativeTheme, type BrowserWindow } from "electron";

import { Channel } from "../shared/channels.ts";
import { DaemonLink } from "./daemon/link.ts";
import { registerIpc } from "./ipc.ts";
import { installMenu } from "./menu.ts";
import { electronDataDir, logsDir, resolveHome } from "./paths.ts";
import { registerAppScheme, serveRenderer } from "./protocol.ts";
import { devServerUrl, rendererEntry, rendererOrigin } from "./renderer-origin.ts";
import { hardenWebContents } from "./security.ts";
import { createMainWindow } from "./window.ts";

const DEV_APP_NAME = "Ferro Dev";

const home = resolveHome();
// Before anything reads it: the single-instance lock and Chromium's data live here.
app.setPath("userData", electronDataDir(home));
if (!app.isPackaged) app.setName(DEV_APP_NAME);
registerAppScheme();

if (app.requestSingleInstanceLock()) {
  run();
} else {
  app.quit();
}

function run() {
  mkdirSync(logsDir(home), { recursive: true, mode: 0o700 });
  const log = createLogger(join(logsDir(home), "main.log"), { process: "main" });
  const daemon = new DaemonLink(home, log);
  const origin = rendererOrigin(app.isPackaged);
  // Ferro is dark only for now; native menus, dialogs and scrollbars follow.
  nativeTheme.themeSource = "dark";

  let window: BrowserWindow | undefined;
  const openWindow = () => {
    window = createMainWindow({
      home,
      preloadPath: join(import.meta.dirname, "preload.cjs"),
      entryUrl: rendererEntry(app.isPackaged),
    });
    window.on("closed", () => {
      window = undefined;
    });
  };

  app.on("second-instance", () => {
    if (!window) {
      openWindow();
    } else {
      if (window.isMinimized()) window.restore();
      window.focus();
    }
  });
  // Closing the window keeps the app running, as on every Mac app; the Dock icon reopens it.
  app.on("window-all-closed", () => {});
  app.on("activate", () => {
    if (!window) openWindow();
  });
  process.on("SIGTERM", () => app.quit());
  process.on("SIGINT", () => app.quit());

  void app.whenReady().then(() => {
    hardenWebContents(origin, log);
    if (!devServerUrl(app.isPackaged)) {
      serveRenderer(join(import.meta.dirname, "..", "dist", "renderer"));
    }
    installMenu();
    registerIpc({ appOrigin: origin, log, daemon });
    daemon.on("change", (status) => window?.webContents.send(Channel.daemonStatusChanged, status));
    daemon.start();
    openWindow();
    log.info("ready", { home, version: app.getVersion(), packaged: app.isPackaged });
  });
}
