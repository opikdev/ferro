import { Alert02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";

import { Button } from "@/components/button.tsx";
import { Icon } from "@/components/icon.tsx";

/** How long "Copied" shows on the button before its label comes back. */
const COPIED_MS = 2_000;

/** When Ferro's background service didn't come up: what happened, and a way past it. */
export function LaunchFailed({ details, onRetry }: { details: string; onRetry: () => void }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex flex-1 p-cards [-webkit-app-region:drag]">
      <div className="flex flex-1 items-center justify-center rounded-xl bg-card">
        <div
          role="alert"
          className="flex w-90 flex-col items-center gap-5 text-center [-webkit-app-region:no-drag]"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-destructive-soft">
            <Icon icon={Alert02Icon} className="size-4.5 text-destructive" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-md font-medium">Ferro couldn't start</h1>
            <p className="text-sm leading-paragraph text-muted-foreground">
              Something went wrong while it was getting ready.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="lg"
              onClick={() =>
                void navigator.clipboard.writeText(details).then(() => setCopied(true))
              }
            >
              {copied ? "Copied" : "Copy details"}
            </Button>
            <Button variant="primary" size="lg" onClick={onRetry}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
