import { useState } from "react";

import type { Account } from "@/sample/accounts.ts";

import { AccountsStep } from "./accounts-step.tsx";
import type { OnboardingStep } from "./onboarding-header.tsx";
import { ProjectsStep } from "./projects-step.tsx";
import { useSampleAccounts } from "./use-sample-accounts.ts";
import { useSampleProjects, type ProjectsState } from "./use-sample-projects.ts";

export interface OnboardingStart {
  step: OnboardingStep;
  accounts: Account[];
  projects: ProjectsState;
  /** For design frames: a search already typed, or a dialog already open. */
  query?: string;
  dialog?: { kind: "clone" | "new"; initialValue?: string };
}

/** First run: connect AI accounts, then pick projects. Both steps keep their state going back. */
export function OnboardingScreen({
  start,
  onFinish,
}: {
  start: OnboardingStart;
  onFinish: (projectPaths: string[]) => void;
}) {
  const [step, setStep] = useState(start.step);
  const accounts = useSampleAccounts(start.accounts);
  const projects = useSampleProjects(start.projects);
  return (
    <div className="flex flex-1 p-cards">
      <div className="flex flex-1 items-center justify-center overflow-auto rounded-xl bg-card [-webkit-app-region:drag] *:[-webkit-app-region:no-drag]">
        {step === "accounts" ? (
          <AccountsStep accounts={accounts} onContinue={() => setStep("projects")} />
        ) : (
          <ProjectsStep
            projects={projects}
            initialQuery={start.query}
            initialDialog={start.dialog}
            onBack={() => setStep("accounts")}
            onStart={onFinish}
          />
        )}
      </div>
    </div>
  );
}
