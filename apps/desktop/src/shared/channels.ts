/** IPC channel names; main and preload must agree on them. */
export const Channel = {
  appOpenSettings: "app:open-settings",
  windowFullScreen: "window:full-screen",
  windowFullScreenChanged: "window:full-screen-changed",
} as const;
