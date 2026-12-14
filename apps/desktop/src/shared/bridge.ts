/** What the preload exposes on `window.ferro`; nothing else from Node or Electron leaks. */
export interface FerroBridge {
  app: {
    /** The app menu's Settings… item, or ⌘,. */
    onOpenSettings(listener: () => void): () => void;
  };
  window: {
    /** Full screen hides the traffic lights, so the title bar reclaims their space. */
    isFullScreen(): Promise<boolean>;
    onFullScreenChange(listener: (fullScreen: boolean) => void): () => void;
  };
}

/** What each invoke channel answers with. */
export interface InvokeResults {
  "window:full-screen": boolean;
}

/** What main pushes on each event channel. */
export interface PushPayloads {
  "window:full-screen-changed": boolean;
  "app:open-settings": undefined;
}
