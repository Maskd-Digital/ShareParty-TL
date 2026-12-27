"use server";

import { redirect } from "next/navigation";

import { isStaffMember } from "@/lib/auth/staff";
import { takeAttempt } from "@/lib/security/rate-limit";
import { visitorKey } from "@/lib/security/visitor";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { email: string; error?: string };

const LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;

// One reply for a wrong password, an unknown email and an account that isn't
// staff, so it says nothing about who has an account.
const REFUSED = "That email and password don't match a staff account.";

const text = (formData: FormData, name: string, max: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
};

export async function signInAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = text(formData, "email", 254).trim();
  const password = text(formData, "password", 200);
  if (!email || !password) return { email, error: "Type your email and password." };

  if (!takeAttempt(`staff-login:${await visitorKey()}`, LOGIN_ATTEMPTS, LOGIN_WINDOW_MS)) {
    return { email, error: "Too many tries. Wait 10 minutes, then try again." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      // Wrong details are expected; an outage is not, and shouldn't look like one.
      if (error.status && error.status < 500 && error.status !== 429) return { email, error: REFUSED };
      throw new Error(error.code ?? "auth unavailable");
    }
    if (!(await isStaffMember(data.user.id))) {
      await supabase.auth.signOut({ scope: "local" });
      return { email, error: REFUSED };
    }
  } catch (error) {
    console.error("staff sign-in failed", { error: error instanceof Error ? error.message : "unknown" });
    return { email, error: "Something went wrong on our side. Try again in a minute." };
  }

  redirect("/staff/moderation");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/staff/login");
}
