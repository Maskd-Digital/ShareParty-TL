import "server-only";

import { cache } from "react";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type Staff = { userId: string; email: string };

/** Thrown when a staff-only read or action is reached without staff rights. */
export class NotStaffError extends Error {
  constructor() {
    super("Staff only");
    this.name = "NotStaffError";
  }
}

/** Whether an account is staff. Checked in the table each time, so removing someone works at once. */
export async function isStaffMember(userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("staff_members")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(`Staff check failed: ${error.code}`);
  return data?.role === "moderator";
}

/** The signed-in staff member, or null. Asks Supabase Auth, not just the cookie. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return (await isStaffMember(data.user.id)) ? { userId: data.user.id, email: data.user.email ?? "" } : null;
});

/** For the data layer: the staff member, or a NotStaffError. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new NotStaffError();
  return staff;
}
