"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

import { AudioPlayer } from "@/components/passport/audio-player";
import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { FieldError } from "@/components/ui/text-field";
import type { ReviewItem } from "@/lib/data/moderation";
import { formatDateTime } from "@/lib/format";
import { REASON_MAX, type ReviewView, TRANSCRIPT_MAX } from "@/lib/validation/review";

import { reviewAction, type ReviewState } from "./actions";

const TEXTAREA = "mt-2 w-full resize-y rounded-sp border-[1.5px] border-forest bg-white p-4 text-ink";

type ReviewPanelProps = { view: ReviewView; item: ReviewItem | null };

/** The selected item in full, with the decision. Stays put as items come and go. */
export function ReviewPanel({ view, item }: ReviewPanelProps) {
  const [state, formAction, pending] = useActionState(reviewAction, { itemId: null } satisfies ReviewState);
  const statusRef = useRef<HTMLParagraphElement>(null);

  // The decided item's buttons are gone, so focus moves to the result.
  useEffect(() => {
    if (state.itemId === null && (state.done || state.error)) statusRef.current?.focus();
    else if (state.field) document.getElementById(state.field)?.focus();
  }, [state]);

  const mine = item !== null && state.itemId === item.id;
  const message = state.itemId === null || (mine && !state.field) ? (state.done ?? state.error) : undefined;

  return (
    <section aria-label="Selected item" className="md:sticky md:top-6">
      <p
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className={message && !pending ? "mb-4 flex gap-2 rounded-sp bg-mustard/20 p-4 text-small" : "sr-only"}
      >
        {state.error && <AlertIcon className="size-5 shrink-0 text-rust" />}
        {pending ? "" : message}
      </p>
      {item && (
        // Keyed, so one item's typed transcript never lands on the next.
        <ItemReview key={`${view}-${item.id}`} view={view} item={item} state={mine ? state : null} pending={pending} formAction={formAction} />
      )}
    </section>
  );
}

type ItemReviewProps = {
  view: ReviewView;
  item: ReviewItem;
  state: ReviewState | null;
  pending: boolean;
  formAction: (formData: FormData) => void;
};

function ItemReview({ view, item, state, pending, formAction }: ItemReviewProps) {
  const { content } = item;
  const errorFor = (field: ReviewState["field"]) => (!pending && state?.field === field ? state?.error : undefined);
  const transcriptError = errorFor("transcript");
  const reasonError = errorFor("reason");

  // Submitted by hand: a form action would clear the typed text after an error.
  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => formAction(formData));
  }

  return (
    <form action={formAction} onSubmit={submit} className="rounded-panel border border-line bg-white p-6">
      <input type="hidden" name="view" value={view} />
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="from" value={item.status} />

      <h2 className="font-display text-section text-forest">
        {item.firstName}
        {item.town && `, ${item.town}`}
      </h2>
      <p className="mt-1 text-small text-moss">
        {item.toyName} ({item.toyCode}) · {formatDateTime(item.sentAt)}
      </p>

      {content?.kind === "written" && <p className="mt-4 whitespace-pre-line">{content.text}</p>}
      {content?.kind === "voice" && (
        <>
          <div className="mt-4">
            <AudioPlayer src={`/staff/voice/${item.id}`} seconds={content.seconds} peaks={content.peaks} label={`Voice message from ${item.firstName}`} />
          </div>
          <label htmlFor="transcript" className="caps-label mt-6 block text-forest">
            Transcript
          </label>
          <p id="transcript-hint" className="mt-1 text-small text-moss">
            Type what is said, in the language it is said in. Families see it with the recording. Reject
            recordings that give surnames, addresses or phone numbers.
          </p>
          <textarea
            id="transcript"
            name="transcript"
            rows={5}
            maxLength={TRANSCRIPT_MAX}
            defaultValue={content.transcript ?? ""}
            aria-invalid={Boolean(transcriptError)}
            aria-describedby={`transcript-hint${transcriptError ? " transcript-error" : ""}`}
            className={TEXTAREA}
          />
          {transcriptError && <FieldError id="transcript-error">{transcriptError}</FieldError>}
        </>
      )}

      {item.status === "rejected" && item.rejectReason && (
        <p className="mt-4 text-small text-moss">Rejected because: {item.rejectReason}</p>
      )}

      {item.status !== "approved" && (
        <Button type="submit" name="to" value="approved" disabled={pending} className="mt-6">
          {pending ? "Saving…" : "Approve"}
        </Button>
      )}

      {item.status !== "rejected" && (
        <div className="mt-6 border-t border-line pt-6">
          <label htmlFor="reason" className="caps-label text-forest">
            Reason to reject
          </label>
          <p id="reason-hint" className="mt-1 text-small text-moss">
            For the team only. Families don&rsquo;t see it.
          </p>
          <textarea
            id="reason"
            name="reason"
            rows={2}
            maxLength={REASON_MAX}
            aria-invalid={Boolean(reasonError)}
            aria-describedby={`reason-hint${reasonError ? " reason-error" : ""}`}
            className={TEXTAREA}
          />
          {reasonError && <FieldError id="reason-error">{reasonError}</FieldError>}
          <Button type="submit" name="to" value="rejected" variant="destructive" disabled={pending} className="mt-3">
            {item.status === "approved" ? "Take down" : "Reject"}
          </Button>
        </div>
      )}
    </form>
  );
}
