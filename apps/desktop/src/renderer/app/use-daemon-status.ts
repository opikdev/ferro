import { useEffect, useState } from "react";

import { bridge } from "@/lib/bridge.ts";

import type { DaemonStatus } from "../../shared/bridge.ts";

/**
 * The background service's status as main reports it. Outside Electron there is no service, so
 * it counts as ready and the screens behind it can still be seen.
 */
export function useDaemonStatus(): DaemonStatus {
  const [status, setStatus] = useState<DaemonStatus>(() =>
    bridge() ? { kind: "starting" } : { kind: "ready" },
  );
  useEffect(() => {
    const ferro = bridge();
    if (!ferro) return;
    let current = true;
    const unsubscribe = ferro.daemon.onStatus(setStatus);
    void ferro.daemon.status().then((value) => current && setStatus(value));
    return () => {
      current = false;
      unsubscribe();
    };
  }, []);
  return status;
}
