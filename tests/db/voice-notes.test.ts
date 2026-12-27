import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { GET as playPublic } from "@/app/(public)/toy/[code]/voice/[messageId]/route";
import { postVoiceWithPass, postVoiceWithToyId } from "@/lib/data/messages";
import { decide, listForReview } from "@/lib/data/moderation";
import { logToy } from "@/lib/data/toys";
import { createAdminClient } from "@/lib/supabase/admin";
import { VOICE_BARS, type VoiceNote } from "@/lib/validation/voice";

// The signed-in user; everything else is the real local database and Storage.
const session = vi.hoisted(() => ({ userId: null as string | null }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () =>
        session.userId
          ? { data: { user: { id: session.userId, email: "staff@example.com" } }, error: null }
          : { data: { user: null }, error: { name: "AuthSessionMissingError" } },
    },
  }),
}));

const CODE = "vtest1";
const OTHER_CODE = "vtest2";
const TOY_ID = "TESTV2";
const note: VoiceNote = {
  bytes: new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, ...new Array(200).fill(7)]),
  type: "audio/webm",
  seconds: 12,
  peaks: new Array(VOICE_BARS).fill(50),
};
const byToyId = (toyId = TOY_ID) => postVoiceWithToyId({ code: CODE, toyId, firstName: "Amaya", town: "Kandy", note });
const play = (code: string, id: number) =>
  playPublic(new Request("http://localhost"), { params: Promise.resolve({ code, messageId: String(id) }) });

let db: ReturnType<typeof createAdminClient>;
let staffId = "";
let strangerId = "";

const files = async () => (await db.storage.from("voice-notes").list(CODE)).data?.length ?? 0;

async function clean() {
  const { data } = await db.storage.from("voice-notes").list(CODE);
  if (data?.length) await db.storage.from("voice-notes").remove(data.map((file) => `${CODE}/${file.name}`));
  await db.from("toys").delete().in("qr_code", [CODE, OTHER_CODE]);
}

async function newestMessage() {
  const { data } = await db
    .from("messages")
    .select("id, status, kind, toys!inner(qr_code)")
    .eq("toys.qr_code", CODE)
    .order("id", { ascending: false })
    .limit(1)
    .single();
  return data as unknown as { id: number; status: string; kind: string };
}

beforeAll(async () => {
  db = createAdminClient();
  await clean();
  const { data: type } = await db.from("toy_types").select("id").limit(1).single();
  await db.from("toys").insert([
    { type_id: type?.id, toy_id: TOY_ID, qr_code: CODE },
    { type_id: type?.id, toy_id: "TESTV3", qr_code: OTHER_CODE },
  ]);
  const user = async () => {
    const { data, error } = await db.auth.admin.createUser({ email: `${randomUUID()}@example.com`, password: randomUUID() });
    if (error) throw error;
    return data.user.id;
  };
  [staffId, strangerId] = [await user(), await user()];
  const { error } = await db.from("staff_members").insert({ user_id: staffId });
  if (error) throw error;
});

afterAll(async () => {
  await clean();
  await Promise.all([staffId, strangerId].map((id) => db.auth.admin.deleteUser(id)));
});

test("a wrong Toy ID saves nothing and leaves no recording behind", async () => {
  const before = await files();
  expect(await byToyId("TESTV3")).toBe(false);
  expect(await files()).toBe(before);
});

test("a pass posts one voice note, then is spent", async () => {
  const hash = randomUUID();
  const logged = await logToy({ code: CODE, toyId: TOY_ID, firstName: "Ravi", town: null, passHash: hash });
  if (!logged) throw new Error("not logged");
  expect(await postVoiceWithPass(CODE, logged.logId, hash, note)).toBe(true);
  const stored = await files();
  expect(await postVoiceWithPass(CODE, logged.logId, hash, note)).toBe(false);
  expect(await files()).toBe(stored);
});

test("an expired pass is refused", async () => {
  const hash = randomUUID();
  const logged = await logToy({ code: CODE, toyId: TOY_ID, firstName: "Hana", town: null, passHash: hash });
  await db.from("toy_logs").update({ message_token_expires_at: "2020-01-01T00:00:00Z" }).eq("id", logged?.logId);
  expect(await postVoiceWithPass(CODE, logged?.logId ?? 0, hash, note)).toBe(false);
});

test("a voice note plays publicly only while approved, and only on its own toy", async () => {
  expect(await byToyId()).toBe(true);
  const { id } = await newestMessage();
  expect((await play(CODE, id)).status).toBe(404);

  session.userId = staffId;
  const pending = { view: "messages", id, from: "pending" } as const;
  expect(await decide({ ...pending, to: "approved", transcript: null })).toEqual({ result: "needs-transcript" });
  expect((await newestMessage()).status).toBe("pending");
  expect(await decide({ ...pending, to: "approved", transcript: "Start with the owl." })).toEqual({ result: "done", toyCode: CODE });

  const response = await play(CODE, id);
  expect(response.status).toBe(302);
  expect((await play(OTHER_CODE, id)).status).toBe(404);

  // Safari only plays audio from servers that answer partial downloads.
  const part = await fetch(response.headers.get("Location") ?? "", { headers: { Range: "bytes=0-1" } });
  expect(part.status).toBe(206);
  expect(part.headers.get("content-type")).toBe("audio/webm");
  expect((await part.arrayBuffer()).byteLength).toBe(2);

  // A second reviewer still looking at the pending item changes nothing.
  expect(await decide({ ...pending, to: "rejected", reason: "Late" })).toEqual({ result: "changed" });

  expect(await decide({ view: "messages", id, from: "approved", to: "rejected", reason: "Gives a surname" })).toEqual({
    result: "done",
    toyCode: CODE,
  });
  expect((await play(CODE, id)).status).toBe(404);
});

test("the queue lists names and messages for staff", async () => {
  session.userId = staffId;
  const messages = await listForReview("messages", "pending", 50);
  expect(messages.items.some((item) => item.toyCode === CODE && item.content?.kind === "voice")).toBe(true);
  const names = await listForReview("names", "pending", 1);
  expect(names.items).toHaveLength(1);
  expect(names.hasMore).toBe(true);
});

test("signed out and non-staff accounts can't list or decide", async () => {
  const { id } = await newestMessage();
  for (const userId of [null, strangerId]) {
    session.userId = userId;
    await expect(listForReview("messages", "pending", 50)).rejects.toThrow("Staff only");
    await expect(decide({ view: "messages", id, from: "rejected", to: "approved", transcript: "x" })).rejects.toThrow("Staff only");
  }
});

test("the database itself refuses approval without a transcript, and mixed-up fields", async () => {
  await byToyId();
  const { id } = await newestMessage();
  expect((await db.from("messages").update({ status: "approved" }).eq("id", id)).error?.code).toBe("23514");
  expect((await db.from("messages").update({ body: "words too" }).eq("id", id)).error?.code).toBe("23514");
  expect((await db.from("messages").update({ voice_seconds: 61 }).eq("id", id)).error?.code).toBe("23514");
});

test("the public key reaches no staff rows, messages, functions or recordings", async () => {
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "");
  expect((await anon.from("staff_members").select()).error).not.toBeNull();
  expect((await anon.from("messages").select()).error).not.toBeNull();
  const call = await anon.rpc("post_voice_with_toy_id", {
    p_qr_code: CODE, p_toy_id: TOY_ID, p_first_name: "X", p_town: "", p_path: `${CODE}/${randomUUID()}.webm`,
    p_mime: "audio/webm", p_seconds: 5, p_peaks: [1],
  });
  expect(call.error?.code).toBe("42501");
  const { data } = await db.storage.from("voice-notes").list(CODE);
  const path = `${CODE}/${data?.[0]?.name}`;
  expect((await anon.storage.from("voice-notes").download(path)).error).not.toBeNull();
  expect((await anon.storage.from("voice-notes").upload(`${CODE}/x.webm`, note.bytes, { contentType: "audio/webm" })).error).not.toBeNull();
});
