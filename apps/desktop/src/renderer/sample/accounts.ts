/** The AI accounts Ferro works through, in the order setup shows them. */
export type AccountId = "claude" | "chatgpt" | "gemini";

export type AccountStatus =
  /** Its command-line tool isn't on this Mac yet; connecting installs it first. */
  | { kind: "notInstalled" }
  | { kind: "signedOut" }
  /** Its tool is installing; the installers download silently, so there's no percent. */
  | { kind: "installing" }
  /** The browser is open on the provider's sign-in page. */
  | { kind: "signingIn" }
  /** Signed in at the browser; the tool waits for the code the page shows. */
  | { kind: "enteringCode" }
  | { kind: "connected"; email: string; plan: string }
  | { kind: "failed" }
  /** Signed in, but the plan can't be used here. */
  | { kind: "planNotSupported"; message: string };

export interface Account {
  id: AccountId;
  name: string;
  /** What a row that isn't connected says it offers. */
  offer: string;
  /** The tool that installs for it, named while it installs. */
  tool: string;
  /** Whether sign-in ends with pasting a code back, rather than on its own. */
  signInWithCode: boolean;
  status: AccountStatus;
}

export const CONNECTED: Record<AccountId, Extract<AccountStatus, { kind: "connected" }>> = {
  claude: { kind: "connected", email: "sam@example.com", plan: "Max plan" },
  chatgpt: { kind: "connected", email: "sam@example.com", plan: "Plus plan" },
  gemini: { kind: "connected", email: "sam@example.com", plan: "Google AI Pro" },
};

/** The sample Mac has Claude Code and Codex installed, but not Antigravity. */
export function sampleAccounts(
  statuses: Partial<Record<AccountId, AccountStatus>> = {},
): Account[] {
  return [
    {
      id: "claude",
      name: "Claude",
      offer: "Use your Claude plan",
      tool: "Claude Code",
      signInWithCode: false,
      status: statuses.claude ?? { kind: "signedOut" },
    },
    {
      id: "chatgpt",
      name: "ChatGPT",
      offer: "Use your ChatGPT plan",
      tool: "Codex",
      signInWithCode: false,
      status: statuses.chatgpt ?? { kind: "signedOut" },
    },
    {
      id: "gemini",
      name: "Gemini",
      offer: "Use your Google AI plan",
      tool: "Antigravity",
      signInWithCode: true,
      status: statuses.gemini ?? { kind: "notInstalled" },
    },
  ];
}
