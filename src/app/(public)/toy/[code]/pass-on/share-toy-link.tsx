"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type ShareToyLinkProps = {
  code: string;
  toyName: string;
};

type Outcome = "idle" | "copied" | "manual";

/**
 * Shares the toy page link: the phone's share sheet where there is one,
 * otherwise copies it. The link is the same one the lid's QR code opens.
 */
export function ShareToyLink({ code, toyName }: ShareToyLinkProps) {
  const [outcome, setOutcome] = useState<Outcome>("idle");

  async function share() {
    const url = `${window.location.origin}/toy/${code}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: toyName, text: `Follow ${toyName}'s journey`, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return; // closed the sheet
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setOutcome("copied");
    } catch {
      setOutcome("manual"); // no clipboard access: show the link to copy by hand
    }
  }

  return (
    <div>
      <Button onClick={share}>Share the toy link</Button>
      <p aria-live="polite" className="mt-2 min-h-5 text-small text-moss">
        {outcome === "copied" && "Link copied. Send it to the next family."}
        {outcome === "manual" && (
          <>
            Copy this link: <span className="font-bold break-all text-forest">{`${window.location.origin}/toy/${code}`}</span>
          </>
        )}
      </p>
    </div>
  );
}
