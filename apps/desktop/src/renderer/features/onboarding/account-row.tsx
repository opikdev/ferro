import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { AccountMark } from "@/components/account-mark.tsx";
import { Button } from "@/components/button.tsx";
import { Icon } from "@/components/icon.tsx";
import { ProgressBar } from "@/components/progress-bar.tsx";
import { Spinner } from "@/components/spinner.tsx";
import type { Account, AccountStatus } from "@/sample/accounts.ts";

import { CodeEntry } from "./code-entry.tsx";

interface AccountRowProps {
  account: Account;
  onConnect: () => void;
  onSubmitCode: (code: string) => void;
  onCancel: () => void;
}

const line = (account: Account, status: AccountStatus): string => {
  switch (status.kind) {
    case "notInstalled":
    case "signedOut":
      return account.offer;
    case "installing":
      return `Installing ${account.tool} · then you'll sign in`;
    case "signingIn":
      return "Waiting for you in the browser";
    case "enteringCode":
      return "Sign in with Google, then paste the code it shows";
    case "connected":
      return `${status.email} · ${status.plan}`;
    case "failed":
      return "Sign-in didn't finish";
    case "planNotSupported":
      return status.message;
  }
};

/** One AI account in setup: its mark, what it is or what's happening, and the one thing to do. */
export function AccountRow({ account, onConnect, onSubmitCode, onCancel }: AccountRowProps) {
  const { status } = account;
  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl bg-raised px-3.5 py-3",
        status.kind === "failed" && "inset-ring inset-ring-destructive-line",
        status.kind === "planNotSupported" && "inset-ring inset-ring-attention-line",
      )}
    >
      <div className="flex items-center gap-3">
        <AccountMark id={account.id} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium">{account.name}</span>
          <span
            className={cn(
              "flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground",
              status.kind === "failed" && "text-destructive",
              status.kind === "planNotSupported" && "text-attention",
            )}
          >
            {status.kind === "signingIn" && <Spinner label="Signing in" className="size-3" />}
            <span className="truncate">{line(account, status)}</span>
          </span>
        </div>
        <AccountAction account={account} onConnect={onConnect} onCancel={onCancel} />
      </div>
      {status.kind === "enteringCode" && <CodeEntry onSubmit={onSubmitCode} />}
    </li>
  );
}

function AccountAction({
  account,
  onConnect,
  onCancel,
}: Pick<AccountRowProps, "account" | "onConnect" | "onCancel">) {
  switch (account.status.kind) {
    case "notInstalled":
      return (
        <Button size="lg" onClick={onConnect}>
          Install
        </Button>
      );
    case "signedOut":
      return (
        <Button size="lg" onClick={onConnect}>
          Sign in
        </Button>
      );
    case "installing":
      return <ProgressBar value={null} label={`Installing ${account.tool}`} className="w-24" />;
    case "signingIn":
    case "enteringCode":
      return (
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
      );
    case "connected":
      return (
        <span className="flex items-center gap-1.5 px-1.5 text-sm text-subtle-foreground">
          <Icon icon={CheckmarkCircle02Icon} className="text-progress" />
          Connected
        </span>
      );
    case "failed":
      return (
        <Button size="lg" onClick={onConnect}>
          Try again
        </Button>
      );
    case "planNotSupported":
      return (
        <Button size="lg" onClick={onConnect}>
          Check again
        </Button>
      );
  }
}
