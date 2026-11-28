import type {Metadata, ResolvingMetadata} from 'next';
import Image from 'next/image';
import {getFormatter, getTranslations, setRequestLocale} from 'next-intl/server';
import {TbArrowUpRight, TbBrandFacebook} from 'react-icons/tb';
import type {Locale} from '@/i18n/routing';
import {PageHeader} from '@/components/page-header';
import {ekovanUpdates} from '@/content/ekovan';
import {ekovanParts} from '@/content/services';
import {site} from '@/content/site';
import {buildMetadata} from '@/lib/metadata';

type Props = {params: Promise<{locale: Locale}>};

/** Splits a list into rows of two. */
function pairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return rows;
}

export async function generateMetadata(
  {params}: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const {locale} = await params;
  return buildMetadata({locale, namespace: 'ekovan', href: '/ekovan', parent});
}

export default async function EkovanPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations('ekovan');
  const format = await getFormatter();

  return (
    <>
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        photoId="deti-v-prirode"
        photoPosition="50% 50%"
      />

      <section className="border-b border-brown bg-card/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-serif text-3xl text-charcoal md:text-4xl">
            {t('statusTitle')}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-charcoal-soft">
            {t.rich('statusBody', {
              fbLink: (chunks) => (
                <a
                  href={site.social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald underline underline-offset-4 hover:text-emerald-deep"
                >
                  {chunks}
                  <TbArrowUpRight
                    className="ml-0.5 inline-block h-4 w-4 align-[-0.125em]"
                    aria-hidden="true"
                  />
                </a>
              )
            })}
          </p>

          {ekovanUpdates.length > 0 ? (
            // A timeline: a brown rail with a dot per update, newest on top.
            // The newest gets a larger filled dot with a halo, older ones a
            // hollow dot. On wider screens the dates hang left of the rail.
            <ol className="mt-10 border-l-2 border-brown/40 sm:ml-44">
              {ekovanUpdates.map((update, index) => {
                const latest = index === 0;
                return (
                  <li
                    key={update.id}
                    className="relative pb-14 pl-6 last:pb-0 sm:pl-8"
                  >
                    <span
                      aria-hidden="true"
                      className={
                        latest
                          ? 'absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-emerald ring-4 ring-emerald/20'
                          : 'absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-emerald bg-cream'
                      }
                    />
                    <article>
                      <time
                        dateTime={update.date}
                        className="block text-sm font-semibold uppercase tracking-wide text-emerald sm:absolute sm:right-[calc(100%+1.5rem)] sm:top-0.5 sm:w-36 sm:text-right"
                      >
                        {/* Noon, so the day never shifts with the time zone. */}
                        {format.dateTime(new Date(`${update.date}T12:00:00`), {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </time>
                      <h3
                        className={`mt-2 font-serif text-charcoal sm:mt-0 ${latest ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}
                      >
                        {t(`updates.${update.id}.title`)}
                      </h3>
                      <p className="mt-3 leading-relaxed text-charcoal-soft">
                        {t(`updates.${update.id}.body`)}
                      </p>

                      {/*
                        Photos two to a row, each row as tall as its pair lets
                        it be: widths follow the aspect ratios, so every image
                        shows whole. Nothing is cropped, which keeps the
                        funding strip printed on project photos intact.
                      */}
                      {pairs(update.images).map((row, rowIndex) => (
                        <div
                          key={rowIndex}
                          className={`flex gap-3 sm:gap-4 ${rowIndex === 0 ? 'mt-6' : 'mt-3 sm:mt-4'}`}
                        >
                          {row.map((image, i) => {
                            const n = rowIndex * 2 + i;
                            const ratio = image.width / image.height;
                            const share = ratio / row.reduce((sum, img) => sum + img.width / img.height, 0);
                            return (
                              <Image
                                key={n}
                                src={image}
                                alt={t(`updates.${update.id}.imageAlt.${n}`)}
                                sizes={`(min-width: 1152px) ${Math.round(900 * share)}px, ${Math.round(100 * share)}vw`}
                                placeholder="blur"
                                className="h-auto min-w-0 rounded-xl border border-brown"
                                style={{flex: `${ratio} 1 0%`}}
                              />
                            );
                          })}
                        </div>
                      ))}

                      {update.facebookUrl ? (
                        <a
                          href={update.facebookUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald underline underline-offset-4 hover:text-emerald-deep"
                        >
                          <TbBrandFacebook className="h-5 w-5 shrink-0" aria-hidden="true" />
                          {t('updatesPostLink')}
                        </a>
                      ) : null}
                    </article>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <h2 className="font-serif text-3xl text-charcoal md:text-4xl">
          {t('partsTitle')}
        </h2>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ekovanParts.map((part) => (
            <li
              key={part}
              className="rounded-xl border border-brown bg-card/25 p-6"
            >
              <h3 className="font-serif text-xl text-charcoal">
                {t(`parts.${part}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">
                {t(`parts.${part}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
