import type { ReactNode } from "react";

import { LaunchFailed } from "@/features/launch/launch-failed.tsx";
import { LaunchScreen } from "@/features/launch/launch-screen.tsx";
import { OnboardingScreen } from "@/features/onboarding/onboarding-screen.tsx";
import { ONBOARDING_FRAMES } from "@/features/onboarding/onboarding-states.tsx";

/** One screen state from the design file, rendered on sample data for side-by-side review. */
export interface DesignState {
  id: string;
  /** The design file's page, such as "01 Launch & onboarding". */
  page: string;
  /** The frame's name on that page. */
  frame: string;
  render: () => ReactNode;
}

const LAUNCH = "01 Launch & onboarding";

const slug = (frame: string) =>
  frame
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");

/** Each step adds the states it builds, in the design file's order. */
export const DESIGN_STATES: readonly DesignState[] = [
  { id: "launch-loading", page: LAUNCH, frame: "Launch · loading", render: () => <LaunchScreen /> },
  {
    id: "launch-failed",
    page: LAUNCH,
    frame: "Launch · failed",
    render: () => (
      <LaunchFailed details="ferrod exited with code 1 before it was ready" onRetry={() => {}} />
    ),
  },
  ...ONBOARDING_FRAMES.map(({ frame, start }) => ({
    id: slug(frame),
    page: LAUNCH,
    frame,
    render: () => <OnboardingScreen start={start} onFinish={() => {}} />,
  })),
];

const PARAM = "state";

export const findDesignState = (id: string | null) =>
  DESIGN_STATES.find((state) => state.id === id);

/** The state in the address, so a reload or hot update keeps showing it. */
export const stateFromUrl = () => new URLSearchParams(location.search).get(PARAM);

export function writeStateToUrl(id: string) {
  const url = new URL(location.href);
  url.searchParams.set(PARAM, id);
  history.replaceState(null, "", url);
}
