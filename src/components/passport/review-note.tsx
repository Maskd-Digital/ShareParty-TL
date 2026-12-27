import { Note } from "@/components/ui/note";

/** Beside the family count, which leaves out names and messages staff haven't checked yet. */
export function ReviewNote() {
  return (
    <Note title="Just added your name or a message?">
      It&rsquo;s saved, but you won&rsquo;t see it here yet. Our team checks every name and message
      first. The family count goes up once your name is approved.
    </Note>
  );
}
