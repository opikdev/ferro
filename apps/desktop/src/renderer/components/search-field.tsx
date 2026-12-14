import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group.tsx";

import { Icon } from "./icon.tsx";

// shadcn's group draws its focus through this exact selector; matching it lets ours replace it.
const FOCUSED =
  "has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** A filled search box above a list; a clear button appears once something is typed. */
export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  className,
}: SearchFieldProps) {
  return (
    <InputGroup
      className={cn(
        "h-7 rounded-[7px] border-transparent bg-hover shadow-none dark:bg-hover",
        `${FOCUSED}:border-foreground/20 ${FOCUSED}:ring-0`,
        className,
      )}
    >
      <InputGroupAddon className="pr-0 pl-2.5">
        <Icon icon={Search01Icon} className="size-3.5 text-faint" />
      </InputGroupAddon>
      <InputGroupInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full pl-2 text-sm md:text-sm"
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.stopPropagation();
            onChange("");
          }
        }}
      />
      {value && (
        <InputGroupAddon align="inline-end" className="pr-1">
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onChange("")}
          >
            <Icon icon={Cancel01Icon} className="size-3.5" />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
