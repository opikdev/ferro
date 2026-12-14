import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type { FormEvent, ReactNode } from "react";

import {
  Dialog as DialogRoot,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog.tsx";

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  lead: string;
  /** The buttons, right-aligned; the submit button sends the form. */
  actions: ReactNode;
  onSubmit: () => void;
  children: ReactNode;
}

/**
 * A small dialog that asks for one or two things: shadcn's dialog parts on the design's card,
 * over the design's scrim instead of shadcn's blur. Enter submits, Escape cancels.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  lead,
  actions,
  onSubmit,
  children,
}: FormDialogProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-scrim supports-backdrop-filter:backdrop-blur-none" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 w-100 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-5 text-foreground shadow-dialog duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          <form onSubmit={submit} className="flex flex-col gap-4.5">
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-md leading-(--text-md--line-height) font-medium">
                {title}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {lead}
              </DialogDescription>
            </div>
            {children}
            <div className="flex justify-end gap-2">{actions}</div>
          </form>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogRoot>
  );
}
