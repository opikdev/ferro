import { useEffect, useRef, useState } from "react";

import { folderName, hueFor, type Project } from "@/sample/projects.ts";

export type CloneJob =
  | { kind: "cloning"; name: string; path: string; link: string; percent: number }
  | { kind: "failed"; name: string; path: string; link: string; message: string };

export interface ProjectsState {
  projects: Project[];
  selected: Set<string>;
  clone?: CloneJob | undefined;
}

/** How often the sample's clone moves on, and by how much. */
const CLONE_TICK_MS = 100;
const CLONE_STEP = 3;
const FULL = 100;
const JUST_ADDED = "Added just now";

/**
 * Setup's projects on sample data: picking, adding, cloning and creating behave as the real
 * ones will. A clone a design frame starts in stays put; one started here runs to the end.
 */
export function useSampleProjects(initial: ProjectsState) {
  const [state, setState] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Puts a folder at the top, ticked; a folder already listed only gets ticked. */
  const add = (path: string) =>
    setState((current) => {
      const listed = current.projects.some((project) => project.path === path);
      const name = folderName(path);
      return {
        ...current,
        projects: listed
          ? current.projects
          : [{ path, name, hue: hueFor(name), used: JUST_ADDED }, ...current.projects],
        selected: new Set(current.selected).add(path),
      };
    });

  const runClone = (job: Extract<CloneJob, { kind: "cloning" }>) => {
    if (job.percent >= FULL) {
      setState((current) => ({ ...current, clone: undefined }));
      add(job.path);
      return;
    }
    setState((current) => ({ ...current, clone: job }));
    timer.current = setTimeout(
      () => runClone({ ...job, percent: Math.min(FULL, job.percent + CLONE_STEP) }),
      CLONE_TICK_MS,
    );
  };

  return {
    ...state,
    toggle: (path: string) =>
      setState((current) => {
        const selected = new Set(current.selected);
        if (!selected.delete(path)) selected.add(path);
        return { ...current, selected };
      }),
    selectAll: (all: boolean) =>
      setState((current) => ({
        ...current,
        selected: new Set(all ? current.projects.map((project) => project.path) : []),
      })),
    add,
    clone: (link: string, path: string) =>
      runClone({ kind: "cloning", name: folderName(path), path, link, percent: 0 }),
    retryClone: (job: CloneJob) => runClone({ ...job, kind: "cloning", percent: 0 }),
    cancelClone: () => {
      clearTimeout(timer.current);
      setState((current) => ({ ...current, clone: undefined }));
    },
    job: state.clone,
  };
}
