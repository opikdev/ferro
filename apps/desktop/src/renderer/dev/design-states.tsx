import type { ReactNode } from "react";

/** One screen state from the design file, rendered on sample data for side-by-side review. */
export interface DesignState {
  id: string;
  /** The design file's page, such as "01 Launch & onboarding". */
  page: string;
  /** The frame's name on that page. */
  frame: string;
  render: () => ReactNode;
}

/** Each step adds the states it builds, in the design file's order. */
export const DESIGN_STATES: readonly DesignState[] = [
  { id: "window", page: "Scaffold", frame: "Empty window", render: () => null },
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
