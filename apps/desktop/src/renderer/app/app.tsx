import { lazy, Suspense } from "react";

import { TitleBar } from "./title-bar.tsx";

// A constant in builds, so production drops the review tool and every sample state.
const DesignReview = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import("@/dev/design-review.tsx")).DesignReview }))
  : undefined;

export function App() {
  return (
    <>
      <div className="flex h-screen flex-col">
        <TitleBar />
        <main data-screen="window" className="flex min-h-0 flex-1 flex-col" />
      </div>
      {DesignReview && (
        <Suspense>
          <DesignReview />
        </Suspense>
      )}
    </>
  );
}
