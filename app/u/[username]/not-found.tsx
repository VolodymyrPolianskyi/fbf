import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function ProfileNotFound() {
  return (
    <main className="projector grain relative min-h-dvh overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-10 sm:px-10">
        <SiteHeader />
        <section className="flex-1 pt-20">
          <h1 className="text-3xl font-semibold tracking-tight">
            No public diary here
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-haze">
            Nobody shares a diary under this name, or it&rsquo;s been made
            private.
          </p>
          <Link
            href="/search"
            className="mt-6 inline-block rounded-full bg-amber px-5 py-2 text-sm font-medium text-ink transition hover:bg-paper"
          >
            Browse films
          </Link>
        </section>
      </div>
    </main>
  );
}
