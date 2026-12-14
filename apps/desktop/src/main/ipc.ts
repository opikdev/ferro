import { BrowserWindow, ipcMain, type IpcMainInvokeEvent } from "electron";

import { Channel } from "../shared/channels.ts";
import type { Logger } from "./log.ts";
import { isTrustedSender } from "./security.ts";

interface IpcOptions {
  appOrigin: string;
  log: Logger;
}

export function registerIpc({ appOrigin, log }: IpcOptions) {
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
    Channel.windowFullScreen,
    guard((event) => BrowserWindow.fromWebContents(event.sender)?.isFullScreen() ?? false),
  );
}
