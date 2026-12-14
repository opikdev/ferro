import { useEffect, useState } from "react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command.tsx";

import {
  DESIGN_STATES,
  findDesignState,
  stateFromUrl,
  writeStateToUrl,
  type DesignState,
} from "./design-states.tsx";

const SHORTCUT_KEY = "d";

const pages = Map.groupBy(DESIGN_STATES, (state) => state.page);

/**
 * Dev builds only: ⇧⌘D jumps to any designed state, shown over the whole window on sample data,
 * to check it side by side with its frame in the design file.
 */
export function DesignReview() {
  const [current, setCurrent] = useState(() => findDesignState(stateFromUrl()));
  const pick = (state: DesignState) => {
    writeStateToUrl(state.id);
    setCurrent(state);
  };
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey && event.shiftKey && event.key.toLowerCase() === SHORTCUT_KEY) {
        event.preventDefault();
        setOpen((wasOpen) => !wasOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const content = current?.render();
  return (
    <>
      {content && (
        <div data-screen={current?.id} className="fixed inset-0 flex flex-col bg-background">
          {content}
        </div>
      )}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Design states"
        description="Jump to a designed state"
      >
        <Command>
          <CommandInput placeholder="Find a state" />
          <CommandList>
            <CommandEmpty>No state matches</CommandEmpty>
            {[...pages].map(([page, states]) => (
              <CommandGroup key={page} heading={page}>
                {states.map((state) => (
                  <CommandItem
                    key={state.id}
                    value={`${page} ${state.frame}`}
                    onSelect={() => {
                      pick(state);
                      setOpen(false);
                    }}
                  >
                    {state.frame}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
