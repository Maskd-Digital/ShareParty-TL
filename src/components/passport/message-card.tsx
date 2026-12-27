import type { Message } from "@/lib/data/toys";
import { formatMonth } from "@/lib/format";

import { AudioPlayer } from "./audio-player";

type MessageCardProps = {
  message: Message;
  pending?: boolean; // the family's own message, before staff have checked it
};

/** A family's message: who, where, when, then their words or recording. */
export function MessageCard({ message, pending = false }: MessageCardProps) {
  return (
    <article className="rounded-sp border border-line bg-white p-4 sm:p-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-bold text-forest">
          {message.firstName}
          {message.town && `, ${message.town}`}
        </p>
        <p className="text-small text-moss">{formatMonth(message.month)}</p>
      </header>
      {pending && (
        <p className="caps-label mt-2 inline-flex rounded-full bg-mustard px-3 py-1 text-ink">Waiting for review</p>
      )}
      {message.kind === "voice" ? (
        <div className="mt-3">
          <AudioPlayer
            src={message.audioSrc}
            seconds={message.seconds}
            peaks={message.peaks}
            transcript={message.transcript}
            label={`Voice message from ${message.firstName}`}
          />
        </div>
      ) : (
        // pre-line keeps the family's line breaks; React escapes the text.
        <p className="mt-3 max-w-[65ch] whitespace-pre-line">{message.text}</p>
      )}
    </article>
  );
}
