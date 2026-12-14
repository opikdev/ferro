import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "cn";

import { ProgressIndicator, ProgressTrack } from "@/components/ui/progress.tsx";

/**
 * A thin lime bar on a track. With no value it slides back and forth, for work that can't say
 * how far along it is, such as an installer that downloads silently.
 */
export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number | null;
  label: string;
  className?: string;
}) {
  return (
    <ProgressPrimitive.Root value={value} aria-label={label} className={cn("w-full", className)}>
      <ProgressTrack className="h-1 rounded-[2px] bg-secondary">
        <ProgressIndicator className="rounded-[2px] bg-progress data-indeterminate:progress-slide" />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}
