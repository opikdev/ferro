/** IPC channel names; main and preload must agree on them. */
export const Channel = {
  appOpenSettings: "app:open-settings",
  daemonRetry: "daemon:retry",
  daemonStatus: "daemon:status",
  daemonStatusChanged: "daemon:status-changed",
  filesPickFolder: "files:pick-folder",
  windowFullScreen: "window:full-screen",
  windowFullScreenChanged: "window:full-screen-changed",
} as const;
