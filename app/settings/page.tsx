import type { Metadata } from "next";
import Link from "next/link";
import { saveProfile } from "@/app/settings/actions";
import { SignInButton } from "@/components/sign-in-button";
import { SiteHeader } from "@/components/site-header";
import { getUser } from "@/lib/diary";
import { getOwnProfile } from "@/lib/profile";
import { supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profile settings — framebyframe",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const STATUS: Record<string, { text: string; tone: "ok" | "bad" }> = {
  saved: { text: "Saved.", tone: "ok" },
  badname: {
    text: "Usernames are 3–20 characters: lower-case letters, numbers and _.",
    tone: "bad",
  },
  taken: { text: "Someone already has that username. Try another.", tone: "bad" },
  signin: { text: "Sign in first, then save again.", tone: "bad" },
  failed: { text: "Couldn’t save that. Try again in a moment.", tone: "bad" },
};

const fieldClass =
  "rounded-lg border border-edge bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-amber/70";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { status } = await searchParams;
  const notice = typeof status === "string" ? STATUS[status] : undefined;
  const user = await getUser();
  const profile = user ? await getOwnProfile(user.id) : null;

  return (
    <main className="projector grain relative min-h-dvh overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-10 sm:px-10">
        <SiteHeader />

        <section className="flex-1 pt-14 pb-16 sm:pt-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber">
            Reel 04 &middot; Your profile
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Your{" "}
            <span className="font-display italic font-normal text-amber">
              profile
            </span>
          </h1>

          {!user ? (
            <div className="mt-8 flex max-w-xl flex-col gap-5">
              <p className="leading-relaxed text-haze">
                Pick a username and share your diary at its own address. Sign
                in with Google first.
              </p>
              <SignInButton
                configured={supabaseConfigured}
                next="/settings"
                label="Sign in to set up your profile"
              />
            </div>
          ) : (
            <form
              action={saveProfile}
              className="mt-8 flex max-w-xl flex-col gap-5 rounded-2xl border border-edge bg-ink-soft/70 p-6"
            >
              {notice ? (
                <p
                  role="status"
                  className={`text-sm ${notice.tone === "ok" ? "text-amber" : "text-paper"}`}
                >
                  {notice.text}
                </p>
              ) : null}

              <label className="flex flex-col gap-1.5 text-[13px] text-haze">
                Username
                <span className="flex items-center gap-2">
                  <span className="text-haze/70">framebyframes.com/u/</span>
                  <input
                    name="username"
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[a-z0-9_]{3,20}"
                    defaultValue={profile?.username ?? ""}
                    autoComplete="username"
                    className={`${fieldClass} min-w-0 flex-1`}
                  />
                </span>
              </label>

              <label className="flex flex-col gap-1.5 text-[13px] text-haze">
                Display name
                <input
                  name="display_name"
                  maxLength={50}
                  defaultValue={profile?.display_name ?? ""}
                  placeholder="Optional — shown instead of your username"
                  className={fieldClass}
                />
              </label>

              <label className="flex items-start gap-3 text-sm text-haze">
                <input
                  type="checkbox"
                  name="diary_public"
                  defaultChecked={profile?.diary_public ?? false}
                  className="mt-0.5 h-4 w-4 accent-amber"
                />
                <span>
                  <span className="text-paper">Make my diary public.</span>{" "}
                  Anyone with the link can see the films you log, when you
                  watched them and how you rated them.
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="submit"
                  className="rounded-full bg-amber px-5 py-2 text-sm font-medium text-ink transition hover:bg-paper"
                >
                  Save
                </button>
                {profile?.diary_public ? (
                  <Link
                    href={`/u/${profile.username}`}
                    className="text-sm text-haze underline-offset-4 hover:text-paper hover:underline"
                  >
                    View your public page &rarr;
                  </Link>
                ) : null}
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
