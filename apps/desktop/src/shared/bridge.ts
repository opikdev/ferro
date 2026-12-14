import { z } from "zod";

/** What the folder is picked for, which decides the dialog's button. */
export const FolderPurpose = z.enum(["add", "place"]);
export type FolderPurpose = z.infer<typeof FolderPurpose>;

/** What the preload exposes on `window.ferro`; nothing else from Node or Electron leaks. */
export interface FerroBridge {
  app: {
    /** The app menu's Settings… item, or ⌘,. */
    onOpenSettings(listener: () => void): () => void;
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
  "files:pick-folder": string | null;
  "window:full-screen": boolean;
}

/** What main pushes on each event channel. */
export interface PushPayloads {
  "window:full-screen-changed": boolean;
  "app:open-settings": undefined;
}
