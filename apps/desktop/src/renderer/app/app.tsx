import { lazy, Suspense, useEffect, useState } from "react";

import { LaunchScreen } from "@/features/launch/launch-screen.tsx";
import { OnboardingScreen } from "@/features/onboarding/onboarding-screen.tsx";
import { FIRST_RUN } from "@/features/onboarding/onboarding-states.tsx";

// A constant in builds, so production drops the review tool and every sample state.
const DesignReview = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import("@/dev/design-review.tsx")).DesignReview }))
  : undefined;

/** How long the sample start takes; long enough to see the launch screen appear. */
const SAMPLE_START_MS = 900;

type Screen = "launch" | "onboarding" | "main";

export function App() {
  const [screen, setScreen] = useState<Screen>("launch");
  useEffect(() => {
    const timer = setTimeout(() => setScreen("onboarding"), SAMPLE_START_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <main data-screen={screen} className="flex h-screen flex-col">
        {screen === "launch" && <LaunchScreen />}
        {screen === "onboarding" && (
          <OnboardingScreen start={FIRST_RUN} onFinish={() => setScreen("main")} />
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
