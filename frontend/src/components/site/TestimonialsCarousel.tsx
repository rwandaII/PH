"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import type { Words } from "@/lib/page-text";
import type { Testimonial } from "@/lib/types";

/** Lines of a comment shown before "View more". */
const LINES = 4;
const LINE_HEIGHT = 22; // px at the default font size (leading-[1.375rem] below); measured on screen

/**
 * "What people say": approved comments from the Contact page, two at a time, in the same
 * testimonial style as the home team section. Long comments show four lines; "View more" opens
 * the card smoothly to the full text.
 */
export function TestimonialsCarousel({ items, words }: { items: Testimonial[]; words: Words }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(items.length / 2);
  const shown = items.slice(page * 2, page * 2 + 2);
  const go = (step: number) => setPage((p) => (p + step + pages) % pages);

  return (
    <section id="what-people-say" aria-labelledby="what-people-say-heading" className="bg-white">
      <div className="mx-auto max-w-[1172px] px-4 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 pt-16">
          <div>
            <h2 id="what-people-say-heading" className="font-display text-[1.875rem] font-normal leading-[1.1] text-navy sm:text-[2.125rem]">
              {words["home.testimonials.heading"]}
            </h2>
            <p className="mt-2 text-[0.90625rem] text-muted">{words["home.testimonials.text"]}</p>
          </div>
          <Link
            href="/contact#comment"
            className="inline-flex min-h-11 items-center border border-accent px-5 text-[0.875rem] font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
          >
            {words["home.testimonials.share"]}
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="mt-10 max-w-[60ch] text-[0.9375rem] leading-[1.6] text-muted">
            {words["home.testimonials.empty"]}{" "}
            <Link href="/contact#comment" className="font-semibold text-accent hover:underline">
              {words["home.testimonials.first"]}
            </Link>
            .
          </p>
        ) : (
          <div className="mt-10 flex items-start gap-2">
            {pages > 1 && <Arrow label="Previous comments" onClick={() => go(-1)} d="M8 2 2 8l6 6" />}
            <ul key={page} className="flex flex-1 flex-wrap gap-x-12 gap-y-10">
              {shown.map((t, i) => (
                <li key={t.id} className="testimonial-in flex-[1_1_420px]" style={{ animationDelay: `${i * 120}ms` }}>
                  <TestimonialCard t={t} more={words["home.testimonials.more"]} less={words["home.testimonials.less"]} />
                </li>
              ))}
            </ul>
            {pages > 1 && <Arrow label="Next comments" onClick={() => go(1)} d="M2 2l6 6-6 6" />}
          </div>
        )}
        {pages > 1 && (
          <p className="mt-6 text-center text-[0.78125rem] text-grey" aria-live="polite">
            {page + 1} of {pages}
          </p>
        )}
      </div>
    </section>
  );
}

function TestimonialCard({ t, more, less }: { t: Testimonial; more: string; less: string }) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(0);
  const [lineHeight, setLineHeight] = useState(LINE_HEIGHT);
  const collapsed = LINES * lineHeight;
  const long = full > collapsed + 2;

  // Measure the whole comment and one line (it grows with the visitor's font size), and again
  // when the width changes.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => {
      setFull(el.scrollHeight);
      setLineHeight(parseFloat(getComputedStyle(el).lineHeight) || LINE_HEIGHT);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [t.message]);

  const initials = t.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <article className="testimonial-card lift-card flex items-start gap-4 bg-white p-2">
      <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-accent text-[0.9375rem] font-bold text-white">
        {initials || "“"}
      </span>
      <div className="min-w-0 flex-1">
        <div className="relative">
          <p
            ref={textRef}
            id={`testimonial-${t.id}`}
            className="font-text overflow-hidden whitespace-pre-line text-[0.90625rem] leading-[1.375rem] text-[#555555] transition-[max-height] duration-500 ease-out"
            style={{ maxHeight: open || !long ? (full || undefined) : collapsed }}
          >
            {t.message}
          </p>
          {long && !open && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
          )}
        </div>
        {long && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`testimonial-${t.id}`}
            onClick={() => setOpen((v) => !v)}
            className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-[0.8125rem] font-semibold text-accent hover:underline"
          >
            {open ? less : more}
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
              <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <p className="mt-5 text-[0.8125rem] font-bold text-band">{t.name}</p>
        <p className="mt-0.5 text-[0.75rem] text-grey">
          {[t.place, formatDate(t.createdAt)].filter(Boolean).join(", ")}
        </p>
      </div>
    </article>
  );
}

function Arrow({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="mt-10 flex h-11 w-11 flex-none items-center justify-center text-[#6cb4d9] transition-transform hover:scale-110 hover:text-accent"
    >
      <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );
}
