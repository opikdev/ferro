import { useEffect, useRef, useState } from "react";

import { CONNECTED, type Account, type AccountId, type AccountStatus } from "@/sample/accounts.ts";

/** How long the sample's browser sign-in and install take before they move on. */
const SIGN_IN_MS = 2_500;
const INSTALL_MS = 4_000;

/**
 * Setup's accounts on sample data, behaving as the real ones will: an install runs straight
 * into sign-in, and a sign-in that ends with a code waits for it. States a design frame starts
 * in stay put; only what the person starts here moves on.
 */
export function useSampleAccounts(initial: Account[]) {
  const [accounts, setAccounts] = useState(initial);
  const timers = useRef(new Map<AccountId, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const running = timers.current;
    return () => {
      for (const timer of running.values()) clearTimeout(timer);
    };
  }, []);

  const setStatus = (id: AccountId, status: AccountStatus) =>
    setAccounts((current) =>
      current.map((account) => (account.id === id ? { ...account, status } : account)),
    );

  const later = (id: AccountId, ms: number, then: () => void) => {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, setTimeout(then, ms));
  };

  const signIn = (account: Account) => {
    setStatus(account.id, { kind: "signingIn" });
    later(account.id, SIGN_IN_MS, () =>
      setStatus(
        account.id,
        account.signInWithCode ? { kind: "enteringCode" } : CONNECTED[account.id],
      ),
    );
  };

  return {
    accounts,
    connect: (account: Account) => {
      if (account.status.kind !== "notInstalled") {
        signIn(account);
        return;
      }
      setStatus(account.id, { kind: "installing" });
      later(account.id, INSTALL_MS, () => signIn(account));
    },
    submitCode: (account: Account) => setStatus(account.id, CONNECTED[account.id]),
    cancel: (account: Account) => {
      clearTimeout(timers.current.get(account.id));
      setStatus(account.id, { kind: "signedOut" });
    },
  };
}
