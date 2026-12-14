import { lazy, Suspense } from "react";

import { LaunchScreen } from "@/features/launch/launch-screen.tsx";

// A constant in builds, so production drops the review tool and every sample state.
const DesignReview = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import("@/dev/design-review.tsx")).DesignReview }))
  : undefined;

export function App() {
  return (
    <>
      {/* Until first run is built, starting is as far as the app goes. */}
      <main data-screen="launch" className="flex h-screen flex-col">
        <LaunchScreen />
      </main>
      {DesignReview && (
        <Suspense>
          <DesignReview />
        </Suspense>
      )}
    </>
  );
}
