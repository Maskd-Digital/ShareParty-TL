import { beforeEach, expect, test, vi } from "vitest";

import { VOICE_BARS } from "@/lib/validation/voice";

import { type MessageState, postMessageAction } from "./actions";

const fake = vi.hoisted(() => ({
  pass: null as { logId: number; tokenHash: string } | null,
  holder: null as { first_name: string; town: string | null } | null,
  saved: { data: true as boolean | null, error: null as { code: string } | null },
  visitor: 0,
  upload: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/lib/security/message-pass", () => ({ readMessagePass: async () => fake.pass, clearMessagePass: vi.fn() }));
vi.mock("@/lib/security/visitor", () => ({
  TOY_ID_ATTEMPTS: 10,
  TOY_ID_WINDOW_MS: 60_000,
  visitorKey: async () => `visitor-${fake.visitor}`,
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    // Only K7M4XP exists, and it is toy k7m2xq's.
    from: () => ({
      select: () => ({
        eq: (_column: string, toyId: string) => ({
          maybeSingle: async () => ({ data: toyId === "K7M4XP" ? { qr_code: "k7m2xq" } : null, error: null }),
        }),
      }),
    }),
    rpc: async (name: string) => (name === "message_pass" ? { data: fake.holder ? [fake.holder] : [], error: null } : fake.saved),
    storage: { from: () => ({ upload: fake.upload, remove: fake.remove }) },
  }),
}));

const START: MessageState = {
  status: "editing",
  needsToyId: true,
  values: { toyId: "", firstName: "", town: "", body: "" },
  errors: {},
};

function voiceForm(toyId = "K7M4XP") {
  const data = new FormData();
  data.set("kind", "voice");
  data.set("voice", new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1])], { type: "audio/webm" }));
  data.set("voiceSeconds", "9");
  data.set("voicePeaks", new Array(VOICE_BARS).fill(10).join(","));
  data.set("toyId", toyId);
  data.set("firstName", "Amaya");
  data.set("consent", "yes");
  return data;
}

beforeEach(() => {
  fake.pass = null;
  fake.holder = null;
  fake.saved = { data: true, error: null };
  fake.visitor += 1; // a fresh visitor, so rate limits don't carry over
  fake.upload.mockReset().mockResolvedValue({ error: null });
  fake.remove.mockReset().mockResolvedValue({ error: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("posts a voice note with the Toy ID", async () => {
  expect(await postMessageAction("k7m2xq", START, voiceForm())).toMatchObject({
    status: "posted",
    firstName: "Amaya",
    message: { kind: "voice", seconds: 9 },
  });
  expect(fake.upload).toHaveBeenCalledOnce();
  expect(fake.remove).not.toHaveBeenCalled();
});

test.each([
  ["no such toy", "k7m2xq", "ZZZZZZ"],
  ["another toy's ID", "p4d9wn", "K7M4XP"],
])("stores nothing for %s", async (_name, code, toyId) => {
  const state = await postMessageAction(code, START, voiceForm(toyId));
  expect(state).toMatchObject({ status: "editing", errors: { toyId: expect.any(String) } });
  expect(fake.upload).not.toHaveBeenCalled();
});

test("stores nothing for an expired or used pass", async () => {
  fake.pass = { logId: 1, tokenHash: "old" };
  expect(await postMessageAction("k7m2xq", START, voiceForm())).toMatchObject({ status: "editing", needsToyId: true });
  expect(fake.upload).not.toHaveBeenCalled();
});

test("stores nothing without consent", async () => {
  const data = voiceForm();
  data.delete("consent");
  expect(await postMessageAction("k7m2xq", START, data)).toMatchObject({ errors: { consent: expect.any(String) } });
  expect(fake.upload).not.toHaveBeenCalled();
});

test.each([
  ["fails", { data: null, error: { code: "XX000" } }],
  ["refuses", { data: false, error: null }],
])("removes the recording when the database %s", async (_name, saved) => {
  fake.saved = saved;
  expect(await postMessageAction("k7m2xq", START, voiceForm())).toMatchObject({ status: "editing" });
  expect(fake.remove).toHaveBeenCalledWith([fake.upload.mock.calls[0][0]]);
});

test("one message per toy from the same visitor", async () => {
  await postMessageAction("k7m2xq", START, voiceForm());
  expect(await postMessageAction("k7m2xq", START, voiceForm())).toMatchObject({ formError: expect.stringContaining("just posted") });
  expect(fake.upload).toHaveBeenCalledOnce();
});

test("written messages still post", async () => {
  const data = voiceForm();
  data.set("kind", "written");
  data.set("body", "Start with the owl.");
  expect(await postMessageAction("k7m2xq", START, data)).toMatchObject({ message: { kind: "written", text: "Start with the owl." } });
});
