import { OrbitSpinner } from "./orbit-spinner.tsx";

/** While Ferro starts. A quick start shows only the empty card, never a flash of the spinner. */
export function LaunchScreen() {
  return (
    <div className="flex flex-1 p-cards [-webkit-app-region:drag]">
      <div className="flex flex-1 items-center justify-center rounded-xl bg-card">
        <div className="reveal-late">
          <OrbitSpinner />
        </div>
        <output className="sr-only">Starting Ferro</output>
      </div>
    </div>
  );
}
