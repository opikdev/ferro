import type { TileHue } from "@/components/project-tile.tsx";

export interface Project {
  /** The folder's absolute path, which is also what tells two projects apart. */
  path: string;
  name: string;
  hue: TileHue;
  /** When an editor or git last touched it, in words. */
  used: string;
}

/** Folders a Mac like the design's sample would have touched lately, most recent first. */
export const RECENT_PROJECTS: readonly Project[] = [
  { path: "/Users/sam/Projects/acme-web", name: "acme-web", hue: "green", used: "Used today" },
  {
    path: "/Users/sam/Projects/billing-api",
    name: "billing-api",
    hue: "orange",
    used: "Used yesterday",
  },
  {
    path: "/Users/sam/Projects/mobile-app",
    name: "mobile-app",
    hue: "violet",
    used: "Used 3 days ago",
  },
  {
    path: "/Users/sam/Projects/edge-functions",
    name: "edge-functions",
    hue: "blue",
    used: "Used last week",
  },
  { path: "/Users/sam/Sites/portfolio", name: "portfolio", hue: "pink", used: "Used 2 weeks ago" },
  {
    path: "/Users/sam/Projects/launch-notes",
    name: "launch-notes",
    hue: "yellow",
    used: "Used 3 weeks ago",
  },
  {
    path: "/Users/sam/Projects/design-tokens",
    name: "design-tokens",
    hue: "green",
    used: "Used last month",
  },
  { path: "/Users/sam/Projects/infra", name: "infra", hue: "orange", used: "Used 2 months ago" },
];

/** The ones the design shows ticked: the three used most recently. */
export const LATELY_USED = new Set(RECENT_PROJECTS.slice(0, 3).map((project) => project.path));

const HUES: readonly TileHue[] = ["green", "orange", "violet", "blue", "yellow", "pink"];

/** A new project's hue, picked from its name so it stays the same every time. */
export function hueFor(name: string): TileHue {
  let sum = 0;
  for (const char of name) sum += char.codePointAt(0) ?? 0;
  return HUES[sum % HUES.length] ?? "green";
}

const HOME = /^\/Users\/[^/]+/;

/** Paths as people read them: the home folder as ~. */
export const displayPath = (path: string) => path.replace(HOME, "~");

/** Where new and cloned projects go unless the person picks another folder. */
export const DEFAULT_PARENT = "/Users/sam/Projects";

export const folderName = (path: string) => path.split("/").findLast(Boolean) ?? path;
