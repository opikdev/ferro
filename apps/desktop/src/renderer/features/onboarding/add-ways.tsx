import { FolderAddIcon, FolderOpenIcon, Link01Icon } from "@hugeicons/core-free-icons";

import { Icon, type IconSvgElement } from "@/components/icon.tsx";

function AddWay({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: IconSvgElement;
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-1 flex-col items-start gap-2.5 rounded-xl bg-raised px-3.5 py-3 text-left transition-colors duration-fast outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon icon={icon} className="text-muted-foreground" />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
    </button>
  );
}

/** The three ways in: a folder on this Mac, a link to clone, or an empty new one. */
export function AddWays({
  onOpenFolder,
  onClone,
  onNew,
}: {
  onOpenFolder: () => void;
  onClone: () => void;
  onNew: () => void;
}) {
  return (
    <div className="flex gap-cards">
      <AddWay
        icon={FolderOpenIcon}
        label="Open folder"
        hint="On this Mac · ⌘O"
        onClick={onOpenFolder}
      />
      <AddWay icon={Link01Icon} label="Clone" hint="From a link" onClick={onClone} />
      <AddWay icon={FolderAddIcon} label="New project" hint="Start empty" onClick={onNew} />
    </div>
  );
}
