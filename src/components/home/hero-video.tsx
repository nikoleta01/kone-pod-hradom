"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import { heroVideo } from "@/content/media";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/**
 * May the video start by itself? No on reduced motion, on Data Saver, or on
 * a 2G-class connection: those visitors asked for less motion or less data,
 * and weak rural signal should never pay for a background loop unasked.
 * They get the poster and a button to play it themselves.
 */
function canAutoplay(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const connection = (navigator as Navigator & { connection?: NetworkInformation })
    .connection;
  if (connection?.saveData) return false;
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) {
    return false;
  }
  return true;
}

/**
 * The hero's full-bleed background. The poster paints first and stays as the
 * fallback; the video is only mounted after the page has loaded, is revealed
 * once it plays, and pauses while the hero is scrolled out of view.
 *
 * Visitors whose settings rule out autoplay (see `canAutoplay`) see the
 * poster with a "Play video" button; once playing it becomes "Pause", and a
 * video they paused stays paused when they scroll back. Everyone else gets
 * the silent loop as before, with no button. The footage itself is
 * decorative: the hero text carries the meaning.
 */
export function HeroVideo() {
  const t = useTranslations("home");
  // null until the visitor's settings are read after mount.
  const [autoplay, setAutoplay] = useState<boolean | null>(null);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  // A pause the visitor chose: scrolling back must not undo it.
  const userPaused = useRef(false);

  const enabled = autoplay === true || requested;
  const manual = autoplay === false;

  useEffect(() => {
    // Deferred so the video never competes with the page's first load.
    const id = window.setTimeout(() => setAutoplay(canAutoplay()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video) return;

    // React sets `muted` only as a property, never as the HTML attribute, and
    // iOS Safari refuses to autoplay a video it does not see as muted.
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");

    let inView = false;

    // iOS refuses autoplay in Low Power Mode, but still allows play() from
    // a tap. So when autoplay is refused, the visitor's first tap, click or
    // key press starts the loop instead of the poster staying for good.
    const gestures = ["touchend", "click", "keydown"] as const;
    function playOnGesture() {
      removeGestureListeners();
      if (inView && !userPaused.current) video?.play().catch(() => {});
    }
    function removeGestureListeners() {
      for (const type of gestures) {
        document.removeEventListener(type, playOnGesture);
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (userPaused.current) return;
          video.play().catch(() => {
            for (const type of gestures) {
              document.addEventListener(type, playOnGesture, { passive: true });
            }
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      removeGestureListeners();
    };
  }, [enabled]);

  function toggle() {
    const video = videoRef.current;
    if (!requested || !video) {
      // First press: mount the video; the effect above starts it.
      userPaused.current = false;
      setRequested(true);
      return;
    }
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  }

  return (
    <div className="absolute inset-0">
      <div aria-hidden="true" className="absolute inset-0">
        {/*
          The video sits underneath at full opacity and the poster covers it,
          fading out once the video really plays. Never the other way round:
          Safari (Mac and iPhone) refuses to autoplay a video it considers
          invisible, so a video waiting at opacity 0 for its first frame never
          gets one.
        */}
        {enabled ? (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => {
              setReady(true);
              setPlaying(true);
            }}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 h-full w-full object-cover"
          >
            {heroVideo.sources.map((source) => (
              <source
                key={source.src}
                src={source.src}
                type={source.type}
                media={"media" in source ? source.media : undefined}
              />
            ))}
          </video>
        ) : null}
        <Image
          src={heroVideo.poster}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className={`object-cover transition-opacity duration-700 motion-reduce:transition-none ${
            ready ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {/*
        z-10: from md up the hero's text container covers the whole video
        and comes later in the page, so without it the button is unclickable.
      */}
      {manual ? (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          className="absolute right-4 top-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full border border-cream/40 bg-emerald-deep/80 px-4 py-2 text-sm font-semibold text-cream backdrop-blur-sm transition hover:bg-emerald-deep sm:right-6"
        >
          {playing ? (
            <TbPlayerPause className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <TbPlayerPlay className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          {playing ? t("heroVideoPause") : t("heroVideoPlay")}
        </button>
      ) : null}
    </div>
  );
}
