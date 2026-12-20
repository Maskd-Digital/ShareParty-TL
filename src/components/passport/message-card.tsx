import type { Message } from "@/lib/data/toys";
import { formatMonth } from "@/lib/format";

type MessageCardProps = { message: Message };

/** A family's approved message: who, where, when, then their words. */
export function MessageCard({ message }: MessageCardProps) {
  return (
    <article className="rounded-sp border border-line bg-white p-4 sm:p-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-bold text-forest">
          {message.firstName}, {message.town}
        </p>
        <p className="text-small text-moss">{formatMonth(message.month)}</p>
      </header>
      <p className="mt-3 max-w-[65ch]">{message.text}</p>
    </article>
  );
}
