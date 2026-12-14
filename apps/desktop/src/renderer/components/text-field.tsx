import { cn } from "cn";
import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input.tsx";

/** The design's input: a hairline that turns to the ring colour on focus, with no glow. */
export function TextField({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "h-7 rounded-[7px] border-input bg-card px-2 text-sm shadow-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-0 aria-invalid:border-destructive aria-invalid:ring-0 md:text-sm dark:bg-card dark:aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}
