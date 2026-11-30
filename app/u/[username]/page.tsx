import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiaryList } from "@/components/diary-list";
import { SiteHeader, TmdbCredit } from "@/components/site-header";
import { getDiary } from "@/lib/diary";
import { displayName, getPublicProfile } from "@/lib/profile";

type Params = Promise<{ username: string }>;

// A private or unknown username is a 404 either way, so this page never
// reveals whether a name is taken.
async function loadProfile(params: Params) {
  const { username } = await params;
  const profile = await getPublicProfile(decodeURIComponent(username));
  if (!profile) notFound();
  return profile;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const profile = await loadProfile(params);
  return {
    title: `${displayName(profile)}’s diary — framebyframe`,
    description: `The films ${displayName(profile)} has watched, logged on framebyframe.`,
  };
}

export default async function PublicDiaryPage({ params }: { params: Params }) {
  const profile = await loadProfile(params);
  const entries = await getDiary(profile.id);
  const name = displayName(profile);

  return (
    <main className="projector grain relative min-h-dvh overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-10 sm:px-10">
        <SiteHeader />

        <section className="flex-1 pt-14 pb-16 sm:pt-20">
          <div className="flex items-center gap-5">
            <span
              aria-hidden="true"
              className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-edge bg-ink-soft font-display text-3xl italic text-amber"
            >
              {name.replace(/^@/, "").charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-semibold tracking-tight sm:text-4xl">
                {name}
              </h1>
              {profile.display_name ? (
                <p className="mt-1 text-sm text-haze">@{profile.username}</p>
              ) : null}
            </div>
          </div>

          {entries === null ? (
            <p className="mt-8 max-w-xl rounded-2xl border border-edge bg-ink-soft/70 p-6 text-sm leading-relaxed text-haze">
              This diary didn&rsquo;t load. Try again in a moment.
            </p>
          ) : entries.length === 0 ? (
            <p className="mt-8 max-w-xl rounded-2xl border border-edge bg-ink-soft/70 p-6 leading-relaxed text-haze">
              {name} hasn&rsquo;t logged any films yet.
            </p>
          ) : (
            <DiaryList entries={entries} />
          )}
        </section>

        <footer className="border-t border-edge pt-6">
          <TmdbCredit />
        </footer>
      </div>
    </main>
  );
}
