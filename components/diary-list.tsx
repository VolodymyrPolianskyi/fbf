import Link from "next/link";
import { deleteEntry } from "@/app/diary/actions";
import { stars, type DiaryEntry } from "@/lib/diary";
import { posterUrl } from "@/lib/tmdb";

// Entries arrive newest first, so months come out in the same order.
function byMonth(entries: DiaryEntry[]) {
  const months = new Map<string, DiaryEntry[]>();
  for (const entry of entries) {
    const key = entry.watched_on.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), entry]);
  }
  return [...months];
}

function monthLabel(key: string) {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function summarise(entries: DiaryEntry[]) {
  const year = new Date().getUTCFullYear().toString();
  const rated = entries.filter((entry) => entry.rating);
  const average = rated.length
    ? rated.reduce((sum, entry) => sum + entry.rating!, 0) / rated.length / 2
    : null;

  return [
    { label: "Films logged", value: String(entries.length) },
    {
      label: `In ${year}`,
      value: String(entries.filter((e) => e.watched_on.startsWith(year)).length),
    },
    {
      label: "Distinct films",
      value: String(new Set(entries.map((entry) => entry.film_id)).size),
    },
    { label: "Average rating", value: average ? `${average.toFixed(1)} ★` : "—" },
  ];
}

// A diary as totals plus a month-by-month list. The owner's own view passes
// `back` so each row gets a Remove button that returns there; a public diary
// leaves it out and is read-only.
export function DiaryList({
  entries,
  back,
}: {
  entries: DiaryEntry[];
  back?: string;
}) {
  return (
    <>
      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-y border-edge py-6 sm:grid-cols-4">
        {summarise(entries).map((stat) => (
          <div key={stat.label}>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-haze/80">
              {stat.label}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-paper">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {byMonth(entries).map(([month, monthEntries]) => (
        <section key={month} className="mt-12">
          <h2 className="font-display text-2xl italic text-amber">
            {monthLabel(month)}
          </h2>
          <ol className="mt-4 divide-y divide-edge border-t border-edge">
            {monthEntries.map((entry) => (
              <DiaryRow key={entry.id} entry={entry} back={back} />
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

function DiaryRow({ entry, back }: { entry: DiaryEntry; back?: string }) {
  const poster = posterUrl(entry.poster_path, "w185");

  return (
    <li className="flex items-center gap-4 py-3">
      <span className="w-8 shrink-0 text-right text-2xl font-semibold tabular-nums text-haze">
        {Number(entry.watched_on.slice(8, 10))}
      </span>

      <Link
        href={`/film/${entry.film_id}`}
        className="group flex min-w-0 flex-1 items-center gap-4"
      >
        <span className="h-15 w-10 shrink-0 overflow-hidden rounded border border-edge bg-ink-soft">
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : null}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium group-hover:text-amber">
            {entry.title}
            {entry.release_year ? (
              <span className="ml-2 font-normal text-haze">{entry.release_year}</span>
            ) : null}
          </span>
          <span className="block text-sm">
            {entry.rating ? (
              <span className="text-amber">{stars(entry.rating)}</span>
            ) : (
              <span className="text-haze/70">Unrated</span>
            )}
            {entry.rewatch ? <span className="ml-3 text-haze">rewatch</span> : null}
          </span>
        </span>
      </Link>

      {back ? (
        <form action={deleteEntry}>
          <input type="hidden" name="id" value={entry.id} />
          <input type="hidden" name="back" value={back} />
          <button
            type="submit"
            aria-label={`Remove ${entry.title} on ${entry.watched_on}`}
            className="text-[13px] text-haze underline-offset-4 hover:text-paper hover:underline"
          >
            Remove
          </button>
        </form>
      ) : null}
    </li>
  );
}
