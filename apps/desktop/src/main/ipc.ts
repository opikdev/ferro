import type { Logger } from "@ferro/daemon/log";
import {
  BrowserWindow,
  dialog,
  ipcMain,
  type IpcMainInvokeEvent,
  type OpenDialogOptions,
} from "electron";

import { FolderPurpose } from "../shared/bridge.ts";
import { Channel } from "../shared/channels.ts";
import type { DaemonLink } from "./daemon/link.ts";
import { isTrustedSender } from "./security.ts";

const PICK_BUTTON: Record<FolderPurpose, string> = {
  add: "Add Project",
  place: "Choose",
};

interface IpcOptions {
  appOrigin: string;
  log: Logger;
  daemon: DaemonLink;
}

export function registerIpc({ appOrigin, log, daemon }: IpcOptions) {
  const guard =
    <T>(handler: (event: IpcMainInvokeEvent, ...args: unknown[]) => T) =>
    (event: IpcMainInvokeEvent, ...args: unknown[]) => {
      if (!isTrustedSender(event.senderFrame?.url, appOrigin)) {
        log.warn("refused ipc from untrusted frame", { url: event.senderFrame?.url });
        throw new Error("untrusted sender");
      }
      return handler(event, ...args);
    };

  ipcMain.handle(
    Channel.daemonStatus,
    guard(() => daemon.status),
  );
  ipcMain.handle(
    Channel.daemonRetry,
    guard(() => daemon.retry()),
  );
  ipcMain.handle(
    Channel.filesPickFolder,
    guard(async (event, purpose) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      const options: OpenDialogOptions = {
        properties: ["openDirectory", "createDirectory"],
        buttonLabel: PICK_BUTTON[FolderPurpose.parse(purpose)],
      };
      const picked = window
        ? await dialog.showOpenDialog(window, options)
        : await dialog.showOpenDialog(options);
      return picked.canceled ? null : (picked.filePaths[0] ?? null);
    }),
  );
  ipcMain.handle(
    Channel.windowFullScreen,
    guard((event) => BrowserWindow.fromWebContents(event.sender)?.isFullScreen() ?? false),
  );
}
