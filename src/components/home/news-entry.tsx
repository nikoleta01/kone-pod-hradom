import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import {
  TbBrandFacebook,
  TbBrandInstagram,
  TbClock,
  TbCurrencyEuro,
} from "react-icons/tb";
import { news, type NewsPost } from "@/content/news";
import { site } from "@/content/site";
import { Entry } from "./entry";

/** Anchor for linking straight to the news. */
export const NEWS_ANCHOR = "aktuality";

/** How many older posts follow the newest one as short dated lines. */
const OLDER_POSTS = 2;

const SOURCE_ICON = {
  facebook: TbBrandFacebook,
  instagram: TbBrandInstagram,
} as const;

/**
 * "Aktuality": the association's news as dated entries in the site's field
 * journal. The newest post gets a short card: date, title, one paragraph,
 * duration and price when it is an event, and links to the full post on
 * Facebook and Instagram. Older posts follow as dated lines under a brown
 * rule. Images keep their own shape, since news images are often posters
 * with lettering that a crop would cut. On a phone the image shrinks to a
 * thumbnail beside the date and title. Renders nothing while there is no
 * news.
 */
export async function NewsEntry() {
  const [latest, ...rest] = news;
  if (!latest) return null;

  const t = await getTranslations("news");
  const format = await getFormatter();
  // Noon, so the day never shifts with the time zone.
  const formatDate = (date: string, withWeekday = false) =>
    format.dateTime(new Date(`${date}T12:00:00`), {
      ...(withWeekday ? { weekday: "long" } : {}),
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  /** An event's day leads its post; other posts show their publish date. */
  const shownDate = (post: NewsPost) => post.event?.date ?? post.date;

  const older = rest.slice(0, OLDER_POSTS);
  const event = latest.event;
  const sources = latest.sources ?? [];

  return (
    <Entry id={NEWS_ANCHOR}>
      <h2 className="font-stencil text-3xl text-charcoal md:text-4xl">
        {t("title")}
      </h2>

      <article className="mt-6 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-5 rounded-xl border border-brown bg-card/25 p-4 sm:mt-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-8 sm:p-6">
        {latest.image ? (
          <div className="self-start overflow-hidden rounded-lg border border-brown/40 sm:row-span-2">
            <Image
              src={latest.image}
              alt={t(`posts.${latest.id}.imageAlt`)}
              sizes="(min-width: 640px) 192px, 112px"
              placeholder="blur"
              className="h-auto w-full"
            />
          </div>
        ) : null}

        <header
          className={`self-center sm:self-end ${latest.image ? "" : "col-span-2"}`}
        >
          <time
            dateTime={shownDate(latest)}
            className="text-sm font-semibold uppercase tracking-wide text-brown"
          >
            {formatDate(shownDate(latest), Boolean(event))}
          </time>
          <h3 className="mt-1 font-stencil text-2xl leading-tight text-charcoal md:text-3xl">
            {t(`posts.${latest.id}.title`)}
          </h3>
        </header>

        <div
          className={`col-span-2 sm:col-span-1 sm:self-start ${latest.image ? "sm:col-start-2" : "sm:col-span-2"}`}
        >
          <p className="max-w-xl leading-relaxed text-charcoal-soft">
            {t(`posts.${latest.id}.body`)}
          </p>

          {event &&
          (event.durationMinutes !== undefined ||
            event.priceEur !== undefined) ? (
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-charcoal">
              {event.durationMinutes !== undefined ? (
                <div className="flex items-center gap-2">
                  <TbClock
                    className="h-5 w-5 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <dt className="sr-only">{t("labels.duration")}</dt>
                  <dd className="font-semibold">
                    {t("duration", { minutes: event.durationMinutes })}
                  </dd>
                </div>
              ) : null}
              {event.priceEur !== undefined ? (
                <div className="flex items-center gap-2">
                  <TbCurrencyEuro
                    className="h-5 w-5 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <dt className="sr-only">{t("labels.price")}</dt>
                  <dd className="font-semibold">
                    {format.number(event.priceEur, {
                      style: "currency",
                      currency: "EUR",
                      maximumFractionDigits: 0,
                    })}
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          {sources.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-x-6">
              {sources.map((source) => {
                const Icon = SOURCE_ICON[source.network];
                return (
                  <li key={source.network}>
                    <a
                      href={source.postUrl ?? site.social[source.network]}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald underline underline-offset-4 hover:text-emerald-deep"
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {t(`source.${source.network}`)}
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </article>

      {older.length > 0 ? (
        <ul className="mt-4 divide-y divide-brown/30 border-y border-brown/30">
          {older.map((post) => (
            <li
              key={post.id}
              className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8"
            >
              <time
                dateTime={shownDate(post)}
                className="text-sm font-semibold uppercase tracking-wide text-brown sm:pt-1"
              >
                {formatDate(shownDate(post), Boolean(post.event))}
              </time>
              <div>
                <h3 className="font-stencil text-xl text-charcoal">
                  {t(`posts.${post.id}.title`)}
                </h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-charcoal-soft">
                  {t(`posts.${post.id}.body`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </Entry>
  );
}
