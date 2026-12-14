import { ArrowLeft02Icon, ArrowRight02Icon, Folder01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useEffect, useState, type DragEvent } from "react";

import { Button } from "@/components/button.tsx";
import { Checkbox } from "@/components/checkbox.tsx";
import { FadeScrollArea } from "@/components/fade-scroll-area.tsx";
import { Icon } from "@/components/icon.tsx";
import { SearchField } from "@/components/search-field.tsx";
import { bridge } from "@/lib/bridge.ts";

import { AddWays } from "./add-ways.tsx";
import { OnboardingHeader } from "./onboarding-header.tsx";
import { CloneDialog, NewProjectDialog } from "./project-dialogs.tsx";
import { CloneRow, ProjectRow } from "./project-rows.tsx";
import type { useSampleProjects } from "./use-sample-projects.ts";

type Projects = ReturnType<typeof useSampleProjects>;
type OpenDialog = { kind: "clone" | "new"; initialValue?: string | undefined } | undefined;

const OPEN_FOLDER_KEY = "o";

const startLabel = (count: number) => `Start with ${count} ${count === 1 ? "project" : "projects"}`;

/** Folders dropped on the window, by their paths on disk. */
const droppedPaths = (event: DragEvent) => {
  const ferro = bridge();
  if (!ferro) return [];
  return [...event.dataTransfer.files].map((file) => ferro.files.pathOf(file)).filter(Boolean);
};

/** Setup's second step: tick the folders Ferro may work in, or add new ones. */
export function ProjectsStep({
  projects,
  initialQuery = "",
  initialDialog,
  onBack,
  onStart,
}: {
  projects: Projects;
  initialQuery?: string | undefined;
  initialDialog?: OpenDialog;
  onBack: () => void;
  onStart: (paths: string[]) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [dialog, setDialog] = useState<OpenDialog>(initialDialog);
  const [dragging, setDragging] = useState(false);
  const { projects: all, selected, job } = projects;

  const openFolder = () =>
    void bridge()
      ?.files.pickFolder("add")
      .then((path) => path && projects.add(path));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey && event.key === OPEN_FOLDER_KEY) {
        event.preventDefault();
        openFolder();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const needle = query.trim().toLowerCase();
  const shown = needle
    ? all.filter((project) => `${project.name} ${project.path}`.toLowerCase().includes(needle))
    : all;
  const count = selected.size;
  const allSelected = all.length > 0 && count === all.length;

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    for (const path of droppedPaths(event)) projects.add(path);
  };
  const dropTarget = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: drop,
  };

  return (
    <div className="flex w-120 flex-col gap-6" {...dropTarget}>
      <OnboardingHeader
        step="projects"
        title="Add your projects"
        lead="Pick the folders Ferro can work in. You can skip this and add them later."
      />
      <AddWays
        onOpenFolder={openFolder}
        onClone={() => setDialog({ kind: "clone" })}
        onNew={() => setDialog({ kind: "new" })}
      />
      {all.length === 0 && !job ? (
        <div
          className={cn(
            "flex h-59 flex-col items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-secondary transition-colors",
            dragging && "border-ring bg-hover",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-hover">
            <Icon icon={Folder01Icon} className="size-4.5 text-muted-foreground" />
          </span>
          <span className="text-sm font-medium">Drop a folder here</span>
          <span className="text-xs text-muted-foreground">
            No recent projects found on this Mac.
          </span>
        </div>
      ) : (
        <section className="flex flex-col gap-2" aria-label="Recent projects">
          <div className="flex items-center justify-between pl-3.5">
            <div className="flex items-center gap-3">
              <Checkbox
                aria-label="Select all"
                checked={allSelected}
                indeterminate={count > 0 && !allSelected}
                onCheckedChange={() => projects.selectAll(!allSelected)}
              />
              <span className="text-sm font-medium">Recent projects</span>
              <span className="text-xs text-muted-foreground">
                {count} of {all.length} selected
              </span>
            </div>
            <SearchField value={query} onChange={setQuery} className="w-45" />
          </div>
          {shown.length === 0 && !job ? (
            <p className="flex h-59 items-center justify-center text-sm text-muted-foreground">
              No projects match “{query.trim()}”.
            </p>
          ) : (
            <FadeScrollArea className="h-59" viewportClassName="[--fade-size:72px]">
              <ul className="flex flex-col gap-cards">
                {job && (
                  <CloneRow
                    job={job}
                    onCancel={projects.cancelClone}
                    onRetry={() => projects.retryClone(job)}
                  />
                )}
                {shown.map((project) => (
                  <ProjectRow
                    key={project.path}
                    project={project}
                    selected={selected.has(project.path)}
                    onToggle={() => projects.toggle(project.path)}
                  />
                ))}
              </ul>
            </FadeScrollArea>
          )}
        </section>
      )}
      <footer className="flex items-center justify-between">
        <Button variant="ghost" size="lg" leadIcon={ArrowLeft02Icon} onClick={onBack}>
          Back
        </Button>
        <Button
          variant={count > 0 ? "primary" : "secondary"}
          size="lg"
          trailIcon={ArrowRight02Icon}
          onClick={() => onStart([...selected])}
        >
          {count > 0 ? startLabel(count) : "Skip for now"}
        </Button>
      </footer>
      <CloneDialog
        key={`clone-${dialog?.initialValue ?? ""}`}
        open={dialog?.kind === "clone"}
        onOpenChange={(open) => !open && setDialog(undefined)}
        initialValue={dialog?.kind === "clone" ? dialog.initialValue : undefined}
        onClone={projects.clone}
      />
      <NewProjectDialog
        key={`new-${dialog?.initialValue ?? ""}`}
        open={dialog?.kind === "new"}
        onOpenChange={(open) => !open && setDialog(undefined)}
        initialValue={dialog?.kind === "new" ? dialog.initialValue : undefined}
        onCreate={projects.add}
      />
    </div>
  );
}
