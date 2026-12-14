import Claude from "@thesvg/react/claude";
import Gemini from "@thesvg/react/gemini";
import OpenAI from "@thesvg/react/openai";
import type { ComponentType, SVGProps } from "react";

import type { AccountId } from "@/sample/accounts.ts";

/** Each account's own mark; OpenAI's is one colour, so it takes the text colour. */
const MARKS: Record<AccountId, ComponentType<SVGProps<SVGSVGElement>>> = {
  claude: Claude,
  chatgpt: OpenAI,
  gemini: Gemini,
};

/** An account's mark on a small tile, so marks of any shape line up in a list. */
export function AccountMark({ id }: { id: AccountId }) {
  const Mark = MARKS[id];
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
      <Mark aria-hidden className="size-4.5 text-foreground" />
    </span>
  );
}
