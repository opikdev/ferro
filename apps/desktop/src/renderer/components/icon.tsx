import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";

export type { IconSvgElement };

/** The design draws every icon at a 1.5 stroke on Hugeicons' 24px grid, whatever its size. */
const STROKE = 1.5;

/** A Hugeicons icon, decorative unless given a label; size it with a `size-*` class. */
export function Icon({
  icon,
  className,
  label,
}: {
  icon: IconSvgElement;
  className?: string;
  label?: string;
}) {
  return (
    <HugeiconsIcon
      icon={icon}
      strokeWidth={STROKE}
      className={cn("size-4 shrink-0", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
