import { useId, useState } from "react";

import { Button } from "@/components/button.tsx";
import { FormDialog } from "@/components/dialog.tsx";
import { TextField } from "@/components/text-field.tsx";
import { bridge } from "@/lib/bridge.ts";
import { DEFAULT_PARENT, displayPath } from "@/sample/projects.ts";

/** The last part of a link, which names the folder a clone lands in. */
const repoName = (link: string) =>
  link
    .trim()
    .replace(/\.git$/, "")
    .split("/")
    .findLast(Boolean) ?? "";

/** Where it will be saved, and a way to pick another parent folder. */
function SaveLine({
  path,
  onParentChange,
}: {
  path: string;
  onParentChange: (parent: string) => void;
}) {
  const ferro = bridge();
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      Saves to {displayPath(path)}
      {ferro && (
        <button
          type="button"
          className="rounded-xs text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() =>
            void ferro.files.pickFolder("place").then((parent) => parent && onParentChange(parent))
          }
        >
          Change
        </button>
      )}
    </p>
  );
}

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the field starts with, for a design frame. */
  initialValue?: string | undefined;
}

export function CloneDialog({
  open,
  onOpenChange,
  initialValue = "",
  onClone,
}: ProjectDialogProps & { onClone: (link: string, path: string) => void }) {
  const fieldId = useId();
  const [link, setLink] = useState(initialValue);
  const [parent, setParent] = useState(DEFAULT_PARENT);
  const name = repoName(link);
  const path = `${parent}/${name}`;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Clone a project"
      lead="Paste a link to a project online."
      onSubmit={() => {
        if (!name) return;
        onClone(link.trim(), path);
        onOpenChange(false);
      }}
      actions={
        <>
          <Button size="lg" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="lg" type="submit" disabled={!name}>
            Clone
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-xs font-medium text-subtle-foreground">
          Link
        </label>
        <TextField
          id={fieldId}
          value={link}
          onChange={(event) => setLink(event.target.value)}
          placeholder="github.com/owner/project"
          spellCheck={false}
        />
        {name && <SaveLine path={path} onParentChange={setParent} />}
      </div>
    </FormDialog>
  );
}

export function NewProjectDialog({
  open,
  onOpenChange,
  initialValue = "",
  onCreate,
}: ProjectDialogProps & { onCreate: (path: string) => void }) {
  const fieldId = useId();
  const [name, setName] = useState(initialValue);
  const [parent, setParent] = useState(DEFAULT_PARENT);
  const trimmed = name.trim();
  const path = `${parent}/${trimmed}`;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="New project"
      lead="Starts as an empty folder."
      onSubmit={() => {
        if (!trimmed) return;
        onCreate(path);
        onOpenChange(false);
      }}
      actions={
        <>
          <Button size="lg" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="lg" type="submit" disabled={!trimmed}>
            Create
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-xs font-medium text-subtle-foreground">
          Name
        </label>
        <TextField
          id={fieldId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="my-project"
          spellCheck={false}
        />
        {trimmed && <SaveLine path={path} onParentChange={setParent} />}
      </div>
    </FormDialog>
  );
}
