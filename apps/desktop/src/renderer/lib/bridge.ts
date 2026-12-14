import type { FerroBridge } from "../../shared/bridge.ts";

declare global {
  interface Window {
    /** Undefined outside Electron, such as in unit tests. */
    ferro?: FerroBridge;
  }
}

export const bridge = (): FerroBridge | undefined => window.ferro;
