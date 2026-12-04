import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import {
  TbBrandFacebook,
  TbChristmasTree,
  TbBrandInstagram,
  TbClock,
  TbCurrencyEuro,
} from "react-icons/tb";
import { news, type NewsPost } from "@/content/news";
import { site } from "@/content/site";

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
 * journal, on a full-width Card Ground (darker beige) band between the
 * service cards and the intro (the page takes it out of the shared column
 * for that).
 *
 * The newest post gets an emerald card with cream text, its date in a
 * cream pill: the splash of colour on the beige band. The card holds the
 * date, title, one paragraph, duration and price when it is an
 * event, and links to the full post on Facebook and Instagram.
 *
 * Older posts follow as dated lines under a brown rule. Images keep their
 * own shape, since news images are often posters with lettering a crop
 * would cut. On a phone the image shrinks to a thumbnail beside the date
 * and title. Renders nothing while there is no news.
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
    <section
      id={NEWS_ANCHOR}
      aria-labelledby="news-title"
      className="mt-10 scroll-mt-28 bg-card sm:mt-16 md:mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 md:py-16">
        <h2
          id="news-title"
          className="font-stencil text-3xl text-charcoal md:text-4xl"
        >
          {t("title")}
        </h2>

        <article className="relative isolate mt-6 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-5 overflow-hidden rounded-xl border border-emerald-deep bg-emerald p-4 text-cream sm:mt-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-8 sm:p-6">
          {/*
            A seasonal watermark: a thin outline tree in a lighter green,
            tucked into the corner behind the text (-z-10 inside the card's
            own stacking context, so it sits under the content but over the
            card's ground). Decorative only. The faintness is `opacity` on
            the whole drawing, not a see-through colour: the icon's trunk
            starts on the tree's bottom line, and a see-through stroke would
            paint the overlap twice and show it brighter.
          */}
          {latest.decoration === "christmas-tree" ? (
            <TbChristmasTree
              aria-hidden="true"
              strokeWidth={1}
              className="pointer-events-none absolute -bottom-6 -right-6 -z-10 h-44 w-44 rotate-6 text-emerald-soft opacity-15 sm:h-60 sm:w-60"
            />
          ) : null}
          {latest.image ? (
            <div className="self-start overflow-hidden rounded-xl border border-cream/40 sm:row-span-2">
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
              className="inline-block rounded-full bg-cream px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-deep"
            >
              {formatDate(shownDate(latest), Boolean(event))}
            </time>
            <h3 className="mt-3 font-stencil text-2xl leading-tight text-cream md:text-3xl">
              {t(`posts.${latest.id}.title`)}
            </h3>
          </header>

          <div
            className={`col-span-2 sm:col-span-1 sm:self-start ${latest.image ? "sm:col-start-2" : "sm:col-span-2"}`}
          >
            <p className="max-w-xl leading-relaxed text-cream/90">
              {t(`posts.${latest.id}.body`)}
            </p>

            {/*
              Duration, price and the post links: each on its own line below
              lg, all on one line from lg up, where the text column has the
              room.
            */}
            <div className="mt-4 flex flex-col gap-y-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
              {event &&
              (event.durationMinutes !== undefined ||
                event.priceEur !== undefined) ? (
                <dl className="flex flex-col gap-y-2 text-cream lg:flex-row lg:gap-x-6">
                  {event.durationMinutes !== undefined ? (
                    <div className="flex items-center gap-2">
                      <TbClock
                        className="h-5 w-5 shrink-0 text-cream"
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
                        className="h-5 w-5 shrink-0 text-cream"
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
                <ul className="flex flex-col lg:flex-row lg:gap-x-6">
                  {sources.map((source) => {
                    const Icon = SOURCE_ICON[source.network];
                    return (
                      <li key={source.network}>
                        <a
                          href={source.postUrl ?? site.social[source.network]}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 font-semibold text-cream underline underline-offset-4 hover:text-cream/80"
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
                  className="text-sm font-semibold uppercase tracking-wide text-emerald sm:pt-1"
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
      </div>
    </section>
  );
}
