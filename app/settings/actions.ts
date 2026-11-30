"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { USERNAME_PATTERN, normaliseUsername } from "@/lib/profile";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

function settingsPath(status: string) {
  return `/settings?status=${status}`;
}

// Like the diary actions, this can be POSTed to directly: the username is
// checked here and again by the database, and RLS only lets people write
// their own row.
export async function saveProfile(formData: FormData) {
  if (!supabaseConfigured) redirect(settingsPath("failed"));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(settingsPath("signin"));

  const username = normaliseUsername(String(formData.get("username") ?? ""));
  if (!USERNAME_PATTERN.test(username)) redirect(settingsPath("badname"));

  const displayName =
    String(formData.get("display_name") ?? "").trim().slice(0, 50) || null;

  // The previous username, so its old public page stops being served.
  const { data: before } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    username,
    display_name: displayName,
    diary_public: formData.get("diary_public") === "on",
    updated_at: new Date().toISOString(),
  });

  if (error) {
    // 23505 is Postgres's unique violation: someone already has the name.
    if (error.code === "23505") redirect(settingsPath("taken"));
    console.error("[framebyframe] could not save profile:", error);
    redirect(settingsPath("failed"));
  }

  if (before?.username) revalidatePath(`/u/${before.username}`);
  revalidatePath(`/u/${username}`);
  revalidatePath("/diary");
  redirect(settingsPath("saved"));
}
