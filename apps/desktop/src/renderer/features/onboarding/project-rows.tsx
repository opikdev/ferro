import { Cancel01Icon, Link01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Button, IconButton } from "@/components/button.tsx";
import { Checkbox } from "@/components/checkbox.tsx";
import { Icon } from "@/components/icon.tsx";
import { ProgressBar } from "@/components/progress-bar.tsx";
import { ProjectTile } from "@/components/project-tile.tsx";
import { displayPath, type Project } from "@/sample/projects.ts";

import type { CloneJob } from "./use-sample-projects.ts";

/** A recent folder to tick: the whole row toggles it. */
export function ProjectRow({
  project,
  selected,
  onToggle,
}: {
  project: Project;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-raised px-3.5 py-2.5 transition-colors duration-fast hover:bg-hover">
        <Checkbox checked={selected} onCheckedChange={onToggle} />
        <ProjectTile name={project.name} hue={project.hue} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">{project.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {displayPath(project.path)}
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{project.used}</span>
      </label>
    </li>
  );
}

/** A clone on its way in, or one that failed, above the list it will join. */
export function CloneRow({
  job,
  onCancel,
  onRetry,
}: {
  job: CloneJob;
  onCancel: () => void;
  onRetry: () => void;
}) {
  const failed = job.kind === "failed";
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-xl bg-raised px-3.5 py-2.5",
        failed && "inset-ring inset-ring-destructive-line",
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-[6px] bg-secondary">
        <Icon
          icon={Link01Icon}
          className={cn("size-3.5", failed ? "text-destructive" : "text-muted-foreground")}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-2">
          <span className="text-sm font-medium">{job.name}</span>
          <span
            className={cn(
              "truncate text-xs",
              failed ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {failed ? job.message : `Cloning · ${job.percent}%`}
          </span>
        </span>
        {!failed && <ProgressBar value={job.percent} label={`Cloning ${job.name}`} />}
      </span>
      {failed ? (
        <>
          <Button onClick={onRetry}>Try again</Button>
          <IconButton icon={Cancel01Icon} label="Dismiss" onClick={onCancel} />
        </>
      ) : (
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </li>
  );
}
