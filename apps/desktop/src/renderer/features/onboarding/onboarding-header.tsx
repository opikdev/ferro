import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import ferroIcon from "@/assets/ferro-icon.png";
import { Icon } from "@/components/icon.tsx";

export type OnboardingStep = "accounts" | "projects";

const STEPS: readonly { id: OnboardingStep; label: string }[] = [
  { id: "accounts", label: "AI accounts" },
  { id: "projects", label: "Projects" },
];

function StepIndicator({ current }: { current: OnboardingStep }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current);
  return (
    <ol className="flex items-center gap-2.5" aria-label="Setup steps">
      {STEPS.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-2.5"
          >
            {index > 0 && <span aria-hidden className="h-px w-6 bg-secondary" />}
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-4.5 items-center justify-center rounded-full text-2xs font-medium",
                  done && "bg-primary-soft text-progress",
                  active && "bg-primary text-primary-foreground",
                  !done && !active && "border-[1.5px] border-secondary text-muted-foreground",
                )}
              >
                {done ? <Icon icon={Tick02Icon} className="size-3" /> : index + 1}
              </span>
              <span
                className={cn(
                  "text-xs",
                  active ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The logo, the step's title and lead, and where setup is. */
export function OnboardingHeader({
  step,
  title,
  lead,
}: {
  step: OnboardingStep;
  title: string;
  lead: string;
}) {
  return (
    <header className="flex flex-col items-center gap-4">
      <img src={ferroIcon} alt="" className="size-12" />
      <div className="flex flex-col items-center gap-1.5 text-center">
        <h1 className="text-2xl font-medium">{title}</h1>
        <p className="text-sm leading-paragraph text-muted-foreground">{lead}</p>
      </div>
      <StepIndicator current={step} />
    </header>
  );
}
