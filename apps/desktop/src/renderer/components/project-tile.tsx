import { cn } from "cn";

/** The tile hues in tokens.css; each project keeps one. */
export type TileHue = "green" | "orange" | "violet" | "blue" | "yellow" | "pink";

/** A project's mark: its first letter on its own hue. */
export function ProjectTile({
  name,
  hue,
  className,
}: {
  name: string;
  hue: TileHue;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-[6px] text-xs font-medium uppercase",
        className,
      )}
      style={{ backgroundColor: `var(--tile-${hue})`, color: `var(--tile-${hue}-foreground)` }}
    >
      {name.charAt(0)}
    </span>
  );
}
