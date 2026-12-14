import { lazy, Suspense, useState } from "react";

import { LaunchFailed } from "@/features/launch/launch-failed.tsx";
import { LaunchScreen } from "@/features/launch/launch-screen.tsx";
import { OnboardingScreen } from "@/features/onboarding/onboarding-screen.tsx";
import { FIRST_RUN } from "@/features/onboarding/onboarding-states.tsx";
import { bridge } from "@/lib/bridge.ts";

import { useDaemonStatus } from "./use-daemon-status.ts";

// A constant in builds, so production drops the review tool and every sample state.
const DesignReview = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import("@/dev/design-review.tsx")).DesignReview }))
  : undefined;

type Screen = "launch" | "failed" | "onboarding" | "main";

export function App() {
  const daemon = useDaemonStatus();
  const [finishedSetup, setFinishedSetup] = useState(false);
  const screen: Screen =
    daemon.kind === "starting"
      ? "launch"
      : daemon.kind === "failed"
        ? "failed"
        : finishedSetup
          ? "main"
          : "onboarding";

  return (
    <>
      <main data-screen={screen} className="flex h-screen flex-col">
        {screen === "launch" && <LaunchScreen />}
        {daemon.kind === "failed" && (
          <LaunchFailed details={daemon.details} onRetry={() => void bridge()?.daemon.retry()} />
        )}
        {screen === "onboarding" && (
          <OnboardingScreen start={FIRST_RUN} onFinish={() => setFinishedSetup(true)} />
        )}
        {/* The main window comes next; until then, setup leads to an empty card. */}
        {screen === "main" && (
          <div className="flex flex-1 p-cards [-webkit-app-region:drag]">
            <div className="flex-1 rounded-xl bg-card" />
          </div>
        )}
      </main>
      {DesignReview && (
        <Suspense>
          <DesignReview />
        </Suspense>
      )}
    </>
  );
}
