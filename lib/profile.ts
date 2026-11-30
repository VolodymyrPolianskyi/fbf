import "server-only";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

// Profiles give a diary a public address, /u/<username>. Row-level security
// hides private profiles from everyone but their owner, so a private username
// looks exactly like one nobody has taken.

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  diary_public: boolean;
};

const COLUMNS = "id, username, display_name, diary_public";

// Same rule as the check constraint in supabase/schema.sql.
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export function normaliseUsername(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

async function selectProfile(column: "id" | "username", value: string) {
  if (!supabaseConfigured) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(COLUMNS)
    .eq(column, value)
    .maybeSingle();

  if (error) {
    console.error("[framebyframe] could not read profile:", error);
    return null;
  }
  return data as Profile | null;
}

export function getOwnProfile(userId: string) {
  return selectProfile("id", userId);
}

// A public profile by username, or null when there is none or it is private.
export async function getPublicProfile(username: string) {
  const profile = await selectProfile("username", normaliseUsername(username));
  return profile?.diary_public ? profile : null;
}

export function displayName(profile: Profile) {
  return profile.display_name || `@${profile.username}`;
}
