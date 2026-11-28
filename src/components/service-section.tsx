"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import {
  TbArrowDown,
  TbArrowRight,
  TbClock,
  TbHourglass,
  TbMoodKid,
  TbSchool,
  TbUserHeart,
  TbUsers,
} from "react-icons/tb";

/**
 * Icons a key fact can wear. Passed by name, since a server page cannot
 * hand a component to this client one.
 */
const HIGHLIGHT_ICONS = {
  age: TbMoodKid,
  duration: TbClock,
  capacity: TbUsers,
  guide: TbUserHeart,
  audience: TbSchool,
} as const;

export type HighlightIcon = keyof typeof HIGHLIGHT_ICONS;

/** One key fact shown at a glance under the offer's heading. */
export type ServiceHighlight = {
  icon: HighlightIcon;
  label: string;
  /** A single value, or several shown as a bulleted list. */
  value: string | string[];
};

/**
 * A paragraph of the longer text: plain, or opening with a bold lead-in
 * (a named feature such as the sensory path) that runs on into the text.
 */
export type ServiceParagraph = string | { lead: string; text: string };

/**
 * The longer text an offer can carry in `services.items.<id>.details`.
 * Only `paragraphs` is required.
 */
export type ServiceDetails = {
  paragraphs: ServiceParagraph[];
  listTitle?: string;
  list?: string[];
  closing?: string;
};

/** The notice an offer can carry in `services.items.<id>.note`. */
export type ServiceNote = { title: string; body: string; href?: AppPathname };

type Props = {
  photo?: { src: StaticImageData; alt: string; position?: string };
  /** From md up, put the photo on the right instead of the left. */
  photoRight?: boolean;
  title: string;
  tagline?: string;
  summary: string;
  details?: ServiceDetails | null;
  /**
   * A short notice about the offer itself (e.g. "still being prepared"),
   * always visible at the end of the text, outside "Read more". With an
   * `href`, its title links to the page where the offer lives.
   */
  note?: ServiceNote;
  /** Key facts shown at a glance under the heading, age first. */
  highlights?: ServiceHighlight[];
  labels: { readMore: string; readLess: string };
};

/**
 * One offer on the Ponuka page, written as plain page text rather than a
 * card: its name and tagline as a heading, then its key facts (age first)
 * on a deep-green panel in cream, the one solid block in the section, so
 * the page can be scanned without opening anything, then
 * the photo beside the text.
 *
 * A long text shows its summary with "Read more" at the end. Opening it
 * continues the text right after the summary, in one piece, and the button
 * moves to the end of it, so nothing ever sits between two paragraphs.
 * From md up the photo stays in view while the reader scrolls through a
 * long text, so the room beside it reads as intended, not as a gap.
 *
 * Focus follows the reader: opening moves it to the first new paragraph;
 * closing keeps it on the button and, if the heading has scrolled away,
 * brings the section's top back into view.
 */
export function ServiceSection({
  photo,
  photoRight = false,
  title,
  tagline,
  summary,
  details,
  note,
  highlights = [],
  labels,
}: Props) {
  const [open, setOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const moreId = useId();

  function toggle() {
    if (!open) {
      setOpen(true);
      requestAnimationFrame(() =>
        moreRef.current?.focus({ preventScroll: true }),
      );
      return;
    }
    setOpen(false);
    requestAnimationFrame(() => {
      const section = sectionRef.current;
      if (!section || section.getBoundingClientRect().top >= 0) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      section.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className="scroll-mt-28"
    >
      <h2
        id={headingId}
        className="font-serif text-3xl text-charcoal md:text-4xl"
      >
        {title}
      </h2>
      {tagline ? (
        <p className="mt-2 font-serif text-xl italic text-emerald">{tagline}</p>
      ) : null}

      {highlights.length > 0 ? (
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-emerald bg-emerald-deep p-4 sm:p-5 lg:grid-cols-4">
          {highlights.map((highlight) => {
            const Icon = HIGHLIGHT_ICONS[highlight.icon];
            return (
              <div
                key={highlight.label}
                className={`flex gap-3 ${
                  // A list takes two of the panel's columns and splits into
                  // two columns itself, rather than one tall narrow stack.
                  Array.isArray(highlight.value) ? "col-span-2" : ""
                }`}
              >
                <Icon
                  className="mt-0.5 h-6 w-6 shrink-0 text-cream"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-cream/75">
                    {highlight.label}
                  </dt>
                  <dd className="mt-0.5 font-semibold leading-snug text-cream">
                    {Array.isArray(highlight.value) ? (
                      <ul className="list-disc pl-4 marker:text-cream/60 sm:columns-2 sm:gap-x-10">
                        {highlight.value.map((entry) => (
                          <li key={entry} className="break-inside-avoid pb-1">
                            {entry}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      highlight.value
                    )}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      ) : null}

      <div
        className={`mt-6 ${
          photo
            ? `md:grid md:items-start md:gap-10 lg:gap-14 ${
                // The photo column is always the narrower one, on either side.
                photoRight ? "md:grid-cols-[3fr_2fr]" : "md:grid-cols-[2fr_3fr]"
              }`
            : ""
        }`}
      >
        {photo ? (
          <div
            className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-emerald md:sticky md:top-28 ${
              photoRight ? "md:order-last" : ""
            }`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: photo.position ?? "50% 50%" }}
            />
          </div>
        ) : null}

        <div className={photo ? "mt-6 md:mt-0" : ""}>
          <div className="max-w-prose space-y-4 text-lg leading-relaxed text-charcoal-soft">
            <p>{summary}</p>

            {details && open ? (
              <div
                id={moreId}
                ref={moreRef}
                tabIndex={-1}
                className="space-y-4 outline-none"
              >
                {details.paragraphs.map((paragraph) =>
                  typeof paragraph === "string" ? (
                    <p key={paragraph}>{paragraph}</p>
                  ) : (
                    <p key={paragraph.lead}>
                      <strong className="font-semibold text-charcoal">
                        {paragraph.lead}
                      </strong>{" "}
                      {paragraph.text}
                    </p>
                  ),
                )}
                {details.list?.length ? (
                  <div>
                    <h3 className="font-serif text-xl text-charcoal">
                      {details.listTitle}
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-emerald">
                      {details.list.map((entry) => (
                        <li key={entry}>{entry}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {details.closing ? (
                  <p className="font-serif text-xl italic text-charcoal">
                    {details.closing}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          {details ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={open ? moreId : undefined}
              onClick={toggle}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-emerald transition hover:text-emerald-deep"
            >
              <span className="underline underline-offset-4">
                {open ? labels.readLess : labels.readMore}
              </span>
              <TbArrowDown
                className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${
                  open ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          ) : null}

          {note ? (
            // Same loose, tilted, dashed card as the Ekovan block on the
            // homepage: something still in the making. The body sits under
            // the title's text (pl-7 = icon + gap), not under the icon.
            <div className="mt-8 max-w-prose rotate-[-1deg] rounded-xl border border-dashed border-emerald/50 bg-card p-5 sm:p-6">
              <p className="flex items-center gap-2 font-semibold">
                <TbHourglass
                  className="h-5 w-5 shrink-0 text-emerald"
                  aria-hidden="true"
                />
                {note.href ? (
                  <Link
                    href={note.href}
                    className="inline-flex items-center gap-1 text-emerald underline underline-offset-4 transition hover:text-emerald-deep"
                  >
                    {note.title}
                    <TbArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="text-charcoal">{note.title}</span>
                )}
              </p>
              <p className="mt-2 pl-7 leading-relaxed text-charcoal-soft">
                {note.body}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
