import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

/** The tick is drawn bolder than other icons so it reads at 12px on lime. */
const MARK_STROKE = 2.5;

/**
 * shadcn's checkbox, plus the mixed state a "select all" needs: shadcn's always draws a tick,
 * so a part-selected list would read as all selected.
 */
export function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-faint text-primary-foreground transition-colors outline-none after:absolute after:-inset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 data-indeterminate:border-primary data-indeterminate:bg-primary data-checked:border-primary data-checked:bg-primary",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="group flex size-3 items-center justify-center"
        keepMounted={false}
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          strokeWidth={MARK_STROKE}
          className="size-3 group-data-indeterminate:hidden"
        />
        <HugeiconsIcon
          icon={MinusSignIcon}
          strokeWidth={MARK_STROKE}
          className="hidden size-3 group-data-indeterminate:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
