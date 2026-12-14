import { useEffect, useId, useState } from "react";

import { Button } from "@/components/button.tsx";
import { TextField } from "@/components/text-field.tsx";

/** How long "Link copied" shows before the link's own label comes back. */
const COPIED_MS = 2_000;
/** The sample sign-in page; the real one comes from the tool's output. */
const SAMPLE_SIGN_IN_LINK = "https://accounts.google.com/o/oauth2/auth";

/** The code a sign-in page shows, pasted back here; and the page's link if it never opened. */
export function CodeEntry({ onSubmit }: { onSubmit: (code: string) => void }) {
  const fieldId = useId();
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const trimmed = code.trim();
  return (
    <form
      className="flex flex-col gap-2 pl-11"
      onSubmit={(event) => {
        event.preventDefault();
        if (trimmed) onSubmit(trimmed);
      }}
    >
      <div className="flex items-center gap-2">
        <label htmlFor={fieldId} className="sr-only">
          Sign-in code
        </label>
        <TextField
          id={fieldId}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Paste the code here"
          spellCheck={false}
          autoComplete="off"
          className="flex-1"
        />
        <Button variant="primary" type="submit" disabled={!trimmed}>
          Connect
        </Button>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        Page didn't open?
        <button
          type="button"
          className="rounded-xs text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() =>
            void navigator.clipboard.writeText(SAMPLE_SIGN_IN_LINK).then(() => setCopied(true))
          }
        >
          {copied ? "Link copied" : "Copy the sign-in link"}
        </button>
      </p>
    </form>
  );
}
