import { z } from "zod";

/** What the folder is picked for, which decides the dialog's button. */
export const FolderPurpose = z.enum(["add", "place"]);
export type FolderPurpose = z.infer<typeof FolderPurpose>;

/** Whether the app has its background service, which everything else waits on. */
export type DaemonStatus =
  | { kind: "starting" }
  | { kind: "ready" }
  /** Details is plain text for a bug report: what failed and the service's last output. */
  | { kind: "failed"; details: string };

/** What the preload exposes on `window.ferro`; nothing else from Node or Electron leaks. */
export interface FerroBridge {
  app: {
    /** The app menu's Settings… item, or ⌘,. */
    onOpenSettings(listener: () => void): () => void;
  };
  daemon: {
    status(): Promise<DaemonStatus>;
    onStatus(listener: (status: DaemonStatus) => void): () => void;
    /** Starts over after a failure. */
    retry(): Promise<void>;
  };
  files: {
    /** The macOS folder picker; null when the person cancels. */
    pickFolder(purpose: FolderPurpose): Promise<string | null>;
    /** The path of a file or folder dropped on the window. */
    pathOf(file: File): string;
  };
  window: {
    /** Full screen hides the traffic lights, so the title bar reclaims their space. */
    isFullScreen(): Promise<boolean>;
    onFullScreenChange(listener: (fullScreen: boolean) => void): () => void;
  };
}

/** What each invoke channel answers with. */
export interface InvokeResults {
  "daemon:status": DaemonStatus;
  "daemon:retry": undefined;
  "files:pick-folder": string | null;
  "window:full-screen": boolean;
}

/** What main pushes on each event channel. */
export interface PushPayloads {
  "daemon:status-changed": DaemonStatus;
  "window:full-screen-changed": boolean;
  "app:open-settings": undefined;
}
