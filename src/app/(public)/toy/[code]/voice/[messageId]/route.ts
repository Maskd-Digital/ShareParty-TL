import { approvedRecordingUrl } from "@/lib/data/voice-notes";
import { parseId } from "@/lib/validation/review";
import { isToyCode } from "@/lib/validation/toy";

const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });

/**
 * Plays an approved voice note. Not cached: a takedown works from the next
 * play. Pending, rejected and other toys' notes all get the same 404.
 */
export async function GET(_request: Request, { params }: RouteContext<"/toy/[code]/voice/[messageId]">) {
  const { code, messageId } = await params;
  const id = parseId(messageId);
  if (!id || !isToyCode(code)) return notFound();

  try {
    const url = await approvedRecordingUrl(code, id);
    if (!url) return notFound();
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("voice playback failed", { code, id, error: error instanceof Error ? error.message : "unknown" });
    return new Response(null, { status: 500 });
  }
}
