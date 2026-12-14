import { Loading03Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Icon } from "./icon.tsx";

/**
 * shadcn's spinner (Hugeicons' Loading03, turning) at the design's stroke. The generated one
 * spreads SVG props over a prop of another type, which strict TypeScript refuses.
 */
export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <output className="contents">
      <Icon icon={Loading03Icon} className={cn("animate-spin", className)} />
      {label && <span className="sr-only">{label}</span>}
    </output>
  );
}
