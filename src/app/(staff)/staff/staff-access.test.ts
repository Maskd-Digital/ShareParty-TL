import { beforeEach, expect, test, vi } from "vitest";

import { reviewAction } from "./moderation/actions";
import { GET } from "./voice/[messageId]/route";

const fake = vi.hoisted(() => ({ user: null as { id: string } | null, tables: [] as string[] }));

vi.mock("next/cache", () => ({ updateTag: vi.fn(), refresh: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: fake.user }, error: null }) } }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      fake.tables.push(table);
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) };
    },
  }),
}));

beforeEach(() => {
  fake.tables = [];
});

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
};

test.each([
  ["signed out", null],
  ["signed in but not staff", { id: "someone" }],
])("%s: every staff action and route refuses", async (_name, user) => {
  fake.user = user;
  for (const to of ["approved", "rejected"]) {
    const state = await reviewAction({ itemId: null }, form({ view: "messages", id: "1", from: "pending", to, reason: "No" }));
    expect(state.error).toContain("signed out");
  }
  const response = await GET(new Request("http://localhost"), { params: Promise.resolve({ messageId: "1" }) });
  expect(response.status).toBe(404);
  // Nothing beyond the staff check itself was read.
  expect(fake.tables.filter((table) => table !== "staff_members")).toEqual([]);
});

test("rejecting needs a reason", async () => {
  const state = await reviewAction({ itemId: null }, form({ view: "names", id: "1", from: "pending", to: "rejected", reason: " " }));
  expect(state.field).toBe("reason");
});
