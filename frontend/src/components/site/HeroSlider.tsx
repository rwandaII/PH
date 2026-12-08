"use client";

import { Img } from "@/components/site/Img";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Chevron, SlideArrow } from "./icons";

export interface HeroSlide {
  eyebrow: string;
  light: string;
  bold: string;
  text: string;
  caption: string;
  image: string;
  imageAlt: string;
  href: string;
  /** The button's words; without them, the slider's `button`. */
  button?: string;
}

const INTERVAL_MS = 7000;

/**
 * Home hero: the slide's photo fills the whole area, shaded deep blue from the left so the words
 * read clearly, with the words on the left and two round arrows at the bottom right. The showing
 * photo drifts slowly closer (a gentle zoom); photos cross-fade from one slide to the next.
 * Moves on by itself every 7 seconds; pauses on hover, keyboard focus, a hidden tab,
 * or when the visitor prefers reduced motion.
 */
export function HeroSlider({
  slides,
  programName,
  button,
}: {
  slides: HeroSlide[];
  programName: string;
  /** The button's words on slides that have none of their own. */
  button?: string;
}) {
  const [index, setIndex] = useState(0);
  const [holding, setHolding] = useState(false); // pointer or focus inside
  const [reduced, setReduced] = useState(false);
  const slide = slides[index];
  const many = slides.length > 1;
  const playing = many && !holding && !reduced;
  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, slides.length, index]);

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label={`${programName}: highlights`}
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHolding(false);
      }}
      className="relative flex min-h-[clamp(560px,82vh,760px)] flex-col overflow-hidden bg-navy text-white"
    >
      {/* Photos, one per slide, cross-fading. The showing photo drifts slowly closer (hero-zoom,
          globals.css); the others wait at the end size so nothing jumps while they fade out. */}
      {slides.map((s, i) => (
        <Img
          key={s.image + i}
          src={s.image}
          alt={i === index ? s.imageAlt : ""}
          aria-hidden={i === index ? undefined : true}
          priority={i === 0}
          sizes="100vw"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out ${i === index ? "hero-zoom opacity-100" : "hero-zoom-rest opacity-0"} ${i % 2 ? "origin-[30%_40%]" : "origin-[70%_45%]"}`}
        />
      ))}
      {/* Shade: deep blue on the words' side, the photo shows through on the right. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,29,71,.94)_0%,rgba(2,52,110,.82)_34%,rgba(2,62,125,.35)_68%,rgba(2,62,125,.12)_100%)] max-md:bg-[linear-gradient(180deg,rgba(0,29,71,.55)_0%,rgba(0,29,71,.88)_55%,rgba(0,29,71,.95)_100%)]"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,rgba(0,29,71,.7),transparent)]" />

      <div className="relative mx-auto flex w-full max-w-[1172px] flex-1 flex-col justify-center px-4 pb-10 pt-24 sm:pt-28">
        {/* key={index}: the words of each slide rise in gently. */}
        <div key={index} className="hero-text-in max-w-[640px]" aria-live={playing ? "off" : "polite"}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.75rem] font-bold uppercase tracking-[.16em] text-[#90e0ef]">
            <span>{slide.eyebrow}</span>
            {slide.caption && slide.caption !== slide.eyebrow && (
              <>
                <span aria-hidden="true" className="h-px w-8 bg-[#90e0ef]/70" />
                <span className="normal-case tracking-normal text-white/90">{slide.caption}</span>
              </>
            )}
          </p>
          <h1 className="font-display mt-5 text-[clamp(2rem,4.2vw,3.25rem)] font-normal leading-[1.1] tracking-[-0.01em] [text-wrap:balance]">
            {slide.light && <>{slide.light} </>}
            <strong className="font-semibold text-white">{slide.bold}</strong>
          </h1>
          {slide.text && <p className="mt-6 max-w-[56ch] text-[1.0625rem] leading-[1.65] text-white/90">{slide.text}</p>}
          <Link
            href={slide.href}
            className="mt-9 inline-flex min-h-12 items-center gap-3 bg-white px-7 text-[0.9375rem] font-semibold text-navy shadow-[0_10px_30px_-12px_rgba(0,0,0,.5)] transition-colors hover:bg-[#e6f2f7]"
          >
            {slide.button || button || "Read more"} <Chevron size={10} />
          </Link>
        </div>
      </div>

      {many && (
        <div className="relative mx-auto flex w-full max-w-[1172px] items-center justify-end px-4 pb-8">
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => go(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:border-white hover:bg-white/10 [&_svg]:h-4 [&_svg]:w-auto"
            >
              <SlideArrow direction="prev" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => go(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:border-white hover:bg-white/10 [&_svg]:h-4 [&_svg]:w-auto"
            >
              <SlideArrow direction="next" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
