"use server";

import { redirect } from "next/navigation";
import type { AuthError } from "@/features/auth/content/auth-copy";
import { captureServerError } from "@/lib/monitoring/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildRedirectUrl } from "@/lib/utils";

/** What the form shows after a submit. Passwords are never sent back. */
export type AuthState = {
  error?: AuthError;
  confirmEmail?: string;
  values?: { fullName: string; email: string };
};

function read(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value: string) {
  return value.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function signInAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = read(formData, "email").toLowerCase();
  const password = read(formData, "password");
  const values = { fullName: "", email };

  if (!isEmail(email) || !password || password.length > 1024) {
    return { error: "invalid", values };
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    captureServerError(error, { action: "sign_in", module: "auth" });

    if (error.status === 429) return { error: "throttled", values };
    if (error.code === "email_not_confirmed") return { error: "unconfirmed", values };
    return { error: error.code === "invalid_credentials" ? "invalid" : "signInFailed", values };
  }

  redirect("/dashboard");
}

export async function signUpAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = read(formData, "fullName");
  const email = read(formData, "email").toLowerCase();
  const password = read(formData, "password");
  const confirmPassword = read(formData, "confirmPassword");
  const values = { fullName, email };

  if (!fullName || fullName.length > 120 || !isEmail(email) || password.length < 8 || password.length > 1024) {
    return { error: "signUpFailed", values };
  }

  if (password !== confirmPassword) {
    return { error: "mismatch", values };
  }

  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    captureServerError(error, { action: "sign_up", module: "auth" });
    if (error.status === 429) return { error: "throttled", values };
    const taken = error.code === "user_already_exists" || error.code === "email_exists";
    return { error: taken ? "emailTaken" : "signUpFailed", values };
  }

  if (!data.session) {
    return { confirmEmail: email };
  }

  redirect(buildRedirectUrl("/dashboard", { event: "signup_completed" }));
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();

  await supabase.auth.signOut();

  redirect("/login");
}
