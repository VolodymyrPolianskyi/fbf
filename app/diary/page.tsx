import type { Metadata } from "next";
import Link from "next/link";
import { DiaryList } from "@/components/diary-list";
import { SignInButton } from "@/components/sign-in-button";
import { SiteHeader, TmdbCredit } from "@/components/site-header";
import { getDiary, getUser } from "@/lib/diary";
import { getOwnProfile } from "@/lib/profile";
import { supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your diary — framebyframe",
};

export default async function DiaryPage() {
  const user = await getUser();
  const entries = user ? await getDiary(user.id) : null;
  const profile = user ? await getOwnProfile(user.id) : null;

  return (
    <main className="projector grain relative min-h-dvh overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-10 sm:px-10">
        <SiteHeader />

        <section className="flex-1 pt-14 pb-16 sm:pt-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber">
            Reel 03 &middot; The diary
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Your{" "}
            <span className="font-display italic font-normal text-amber">
              diary
            </span>
          </h1>

          {user ? (
            <p className="mt-4 text-sm text-haze">
              {profile?.diary_public ? (
                <>
                  Public at{" "}
                  <Link
                    href={`/u/${profile.username}`}
                    className="text-paper underline-offset-4 hover:underline"
                  >
                    /u/{profile.username}
                  </Link>
                  .{" "}
                </>
              ) : (
                "Only you can see this diary. "
              )}
              <Link
                href="/settings"
                className="underline underline-offset-4 hover:text-paper"
              >
                {profile?.diary_public ? "Change" : "Share it"}
              </Link>
            </p>
          ) : null}

          {!user ? (
            <div className="mt-8 flex max-w-xl flex-col gap-5">
              <p className="leading-relaxed text-haze">
                Every film you log lands here, by the day you watched it. Sign
                in with Google to start yours.
              </p>
              <SignInButton
                configured={supabaseConfigured}
                next="/diary"
                label="Sign in to see your diary"
              />
            </div>
          ) : entries === null ? (
            <p className="mt-8 max-w-xl rounded-2xl border border-edge bg-ink-soft/70 p-6 text-sm leading-relaxed text-haze">
              Your diary didn&rsquo;t load. Try again in a moment.
            </p>
          ) : entries.length === 0 ? (
            <div className="mt-8 max-w-xl rounded-2xl border border-edge bg-ink-soft/70 p-6">
              <p className="leading-relaxed text-haze">
                Nothing logged yet. Find a film you&rsquo;ve seen and press{" "}
                <span className="text-paper">Log it</span>.
              </p>
              <Link
                href="/search"
                className="mt-5 inline-block rounded-full bg-amber px-5 py-2 text-sm font-medium text-ink transition hover:bg-paper"
              >
                Find a film
              </Link>
            </div>
          ) : (
            <DiaryList entries={entries} back="/diary" />
          )}
        </section>

        <footer className="border-t border-edge pt-6">
          <TmdbCredit />
        </footer>
      </div>
    </main>
  );
}
