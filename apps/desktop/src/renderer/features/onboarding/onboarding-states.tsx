import { CONNECTED, sampleAccounts } from "@/sample/accounts.ts";
import { LATELY_USED, RECENT_PROJECTS } from "@/sample/projects.ts";

import type { OnboardingStart } from "./onboarding-screen.tsx";

const claudeConnected = { claude: CONNECTED.claude } as const;
const recent = { projects: [...RECENT_PROJECTS], selected: new Set(LATELY_USED) };
const siteJob = {
  name: "site",
  path: "/Users/sam/Projects/site",
  link: "github.com/acme/site",
};

/** Setup as each frame on the design file's "01 Launch & onboarding" page shows it. */
export const ONBOARDING_FRAMES: readonly { frame: string; start: OnboardingStart }[] = [
  {
    frame: "Onboarding · AI accounts",
    start: { step: "accounts", accounts: sampleAccounts(claudeConnected), projects: recent },
  },
  {
    frame: "AI accounts · none connected",
    start: { step: "accounts", accounts: sampleAccounts(), projects: recent },
  },
  {
    frame: "AI accounts · signing in",
    start: {
      step: "accounts",
      accounts: sampleAccounts({
        ...claudeConnected,
        chatgpt: { kind: "signingIn" },
        gemini: { kind: "installing" },
      }),
      projects: recent,
    },
  },
  {
    frame: "AI accounts · sign-in failed",
    start: {
      step: "accounts",
      accounts: sampleAccounts({ ...claudeConnected, chatgpt: { kind: "failed" } }),
      projects: recent,
    },
  },
  {
    frame: "AI accounts · plan not supported",
    start: {
      step: "accounts",
      accounts: sampleAccounts({
        claude: {
          kind: "planNotSupported",
          message: "Free plan can't be used here. Needs Pro or higher.",
        },
        chatgpt: CONNECTED.chatgpt,
      }),
      projects: recent,
    },
  },
  {
    frame: "AI accounts · enter code",
    start: {
      step: "accounts",
      accounts: sampleAccounts({ ...claudeConnected, gemini: { kind: "enteringCode" } }),
      projects: recent,
    },
  },
  {
    frame: "Onboarding · Projects",
    start: { step: "projects", accounts: sampleAccounts(claudeConnected), projects: recent },
  },
  {
    frame: "Projects · none selected",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: { ...recent, selected: new Set() },
    },
  },
  {
    frame: "Projects · nothing detected",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: { projects: [], selected: new Set() },
    },
  },
  {
    frame: "Projects · no search match",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: recent,
      query: "invoice",
    },
  },
  {
    frame: "Projects · clone dialog",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: recent,
      dialog: { kind: "clone", initialValue: "github.com/acme/site" },
    },
  },
  {
    frame: "Projects · new project dialog",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: recent,
      dialog: { kind: "new", initialValue: "checkout-service" },
    },
  },
  {
    frame: "Projects · cloning",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: { ...recent, clone: { ...siteJob, kind: "cloning", percent: 42 } },
    },
  },
  {
    frame: "Projects · clone failed",
    start: {
      step: "projects",
      accounts: sampleAccounts(claudeConnected),
      projects: {
        ...recent,
        clone: { ...siteJob, kind: "failed", message: "Couldn't clone. Repository not found." },
      },
    },
  },
];

/** What a first run on this Mac starts with: nothing connected, recent folders found. */
export const FIRST_RUN: OnboardingStart = {
  step: "accounts",
  accounts: sampleAccounts(),
  projects: { projects: [...RECENT_PROJECTS], selected: new Set(LATELY_USED) },
};
