import { ArrowRight02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/button.tsx";

import { AccountRow } from "./account-row.tsx";
import { OnboardingHeader } from "./onboarding-header.tsx";
import type { useSampleAccounts } from "./use-sample-accounts.ts";

type Accounts = ReturnType<typeof useSampleAccounts>;

const connectedLabel = (count: number) =>
  count === 0
    ? "Connect one to continue"
    : `${count} ${count === 1 ? "account" : "accounts"} connected`;

/** Setup's first step: connect at least one AI account, as many as the person has. */
export function AccountsStep({
  accounts: { accounts, connect, submitCode, cancel },
  onContinue,
}: {
  accounts: Accounts;
  onContinue: () => void;
}) {
  const connected = accounts.filter((account) => account.status.kind === "connected").length;
  return (
    <div className="flex w-120 flex-col gap-7">
      <OnboardingHeader
        step="accounts"
        title="Welcome to Ferro"
        lead="Ferro works through the AI plans you already have. Connect one or more."
      />
      <ul className="flex flex-col gap-cards">
        {accounts.map((account) => (
          <AccountRow
            key={account.id}
            account={account}
            onConnect={() => connect(account)}
            onSubmitCode={() => submitCode(account)}
            onCancel={() => cancel(account)}
          />
        ))}
      </ul>
      <footer className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{connectedLabel(connected)}</span>
        <Button
          variant={connected > 0 ? "primary" : "secondary"}
          size="lg"
          trailIcon={ArrowRight02Icon}
          disabled={connected === 0}
          onClick={onContinue}
        >
          Continue
        </Button>
      </footer>
    </div>
  );
}
