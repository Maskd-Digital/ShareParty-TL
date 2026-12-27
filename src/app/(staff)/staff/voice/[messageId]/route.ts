import { NotStaffError } from "@/lib/auth/staff";
import { recordingUrlForStaff } from "@/lib/data/voice-notes";
import { parseId } from "@/lib/validation/review";

const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });

/** Plays any voice note, pending ones included, for signed-in staff only. */
export async function GET(_request: Request, { params }: RouteContext<"/staff/voice/[messageId]">) {
  const id = parseId((await params).messageId);
  if (!id) return notFound();

  try {
    const url = await recordingUrlForStaff(id);
    if (!url) return notFound();
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof NotStaffError) return notFound();
    console.error("staff voice playback failed", { id, error: error instanceof Error ? error.message : "unknown" });
    return new Response(null, { status: 500 });
  }
}
