import type { Metadata } from "next";
import Link from "next/link";
import { Ruled } from "@/components/site/Headings";
import { Chevron } from "@/components/site/icons";
import { Img } from "@/components/site/Img";
import { PageBanner } from "@/components/site/PageBanner";
import { FramedSlides } from "@/components/site/ProgramLayout";
import { PartnerWorld } from "@/components/site/partners/PartnerWorld";
import { reveal } from "@/lib/reveal";
import { getPublicOr, getSiteImages, getWords } from "@/lib/server-api";
import { profileFrom } from "@/lib/words/profile-words";
import { picturesOf, picturesOr } from "@/lib/site-images";
import type { Partner } from "@/lib/types";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "The international and local partners of the Hydraulic Programme of Ruhengeri Diocese: MISEREOR, MEDICUS MUNDI NAVARRA, MANOS UNIDAS, Società di San Vincenzo di Paoli and the Rwandan institutions we work with.",
};

/** Puts the key donors' names in the highlighted sentence on their cards. */
function KeyDonors({ partners, text }: { partners: Partner[]; text: string }) {
  const names = partners.filter((p) => p.badge).map((p) => p.name);
  if (names.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`));
  return (
    <>
      {parts.map((part, i) => {
        const p = partners.find((x) => x.name === part);
        return p ? (
          <a key={i} href={`#partner-${p.id}`} className="donor-mark font-semibold text-navy no-underline">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}

export default async function PartnersPage() {
  const [partners, pics, w] = await Promise.all([getPublicOr<Partner[]>("/partners", []), getSiteImages(), getWords()]);
  // Words staff can change (Dashboard → Pages → Partners) and the profile texts with their changes.
  const p = profileFrom(w);
  const international = partners.filter((p) => p.scope === "international");
  const local = partners.filter((p) => p.scope !== "international");
  // The principal funding partner gets its own photo slide (Dashboard → Pictures & sliders).
  const misereor = partners.find((x) => /misereor/i.test(x.name));
  const misereorPhotos = picturesOf(pics, "partners.misereor");
  const countries = new Set(international.map((p) => p.place.split(",").pop()?.trim()).filter(Boolean));

  const jump = [
    international.length > 0 && { href: "#international", label: w["partners.intro.figInternational"], count: international.length },
    local.length > 0 && { href: "#local", label: w["partners.intro.figLocal"], count: local.length },
    { href: "#where-we-are-going", label: w["partners.intro.jumpGoing"] },
    { href: "#become-a-partner", label: w["partners.intro.jumpBecome"] },
  ].filter(Boolean) as { href: string; label: string; count?: number }[];

  return (
    <>
      <PageBanner title={w["partners.header.title"]} subtitle={w["partners.header.subtitle"]} images={picturesOr(pics, "partners.header")} tone="dark" height={460} />

      {/* Intro */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto grid max-w-[1172px] gap-12 px-4 py-[90px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,.75fr)] lg:gap-16 lg:py-[110px]">
          <div>
            <Ruled>{w["partners.intro.heading"]}</Ruled>
            <p {...reveal(1)} className="mt-[26px] max-w-[64ch] text-[0.96875rem] leading-[1.75] text-ink">
              {p.partnershipsIntro}
            </p>
            <blockquote {...reveal(2)} className="relative mt-10 border-l-[4px] border-[#ffd166] bg-[linear-gradient(100deg,#fff8e1_0%,#ffffff_85%)] py-6 pl-7 pr-5">
              <span aria-hidden="true" className="font-display absolute -top-7 left-4 text-[5.25rem] leading-none text-[#ffd166]">
                “
              </span>
              <p className="font-display text-[1.3125rem] leading-[1.55] text-navy sm:text-[1.4375rem]">
                <KeyDonors partners={partners} text={p.keyDonors} />
              </p>
            </blockquote>
            <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2.5">
              {jump.map((j, i) => (
                <a
                  key={j.href}
                  href={j.href}
                  {...reveal(i, "pop", 70)}
                  className="inline-flex min-h-11 items-center gap-2 border border-accent px-4 text-[0.84375rem] font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                >
                  {j.label}
                  {j.count !== undefined && <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-mist px-1.5 text-[0.75rem] text-navy">{j.count}</span>}
                </a>
              ))}
            </nav>
          </div>

          {/* The partnership at a glance */}
          <aside aria-label="Our partners in numbers" className="grid grid-cols-2 content-start gap-px self-start bg-[#d6e7f0]">
            {[
              { value: partners.length, label: w["partners.intro.figPartners"] },
              { value: international.length, label: w["partners.intro.figInternational"] },
              { value: local.length, label: w["partners.intro.figLocal"] },
              { value: countries.size, label: countries.size === 1 ? w["partners.intro.figCountry"] : w["partners.intro.figCountries"] },
            ].map((f, i) => (
              <div key={f.label} {...reveal(i, "pop", 90)} className="bg-white px-6 py-7">
                <span className="font-display block text-[3.375rem] font-light leading-none text-accent">{f.value}</span>
                <span className="mt-2 block text-[0.8125rem] font-semibold leading-[1.35] text-navy">{f.label}</span>
              </div>
            ))}
            <div className="col-span-2 bg-navy px-6 py-6 text-white">
              <span className="block text-[0.75rem] font-bold uppercase tracking-[.14em] text-[#90e0ef]">{w["partners.intro.sinceLabel"]}</span>
              <span className="mt-1.5 block text-[0.90625rem] leading-[1.55]">{w["partners.intro.since"]}</span>
            </div>
          </aside>
        </div>
      </section>

      {/* International partners */}
      {international.length > 0 && (
        <section id="international" aria-labelledby="international-heading" className="relative scroll-mt-4 overflow-clip bg-[radial-gradient(120%_80%_at_15%_0%,#0a4d8f_0%,#002e6d_45%,#001d47_100%)] text-white">
          <div className="relative mx-auto max-w-[1172px] px-4 py-[90px] lg:py-[110px]">
            <header className="max-w-[720px]">
              <p {...reveal(0)} className="text-[0.75rem] font-bold uppercase tracking-[.18em] text-[#90e0ef]">
                {w["partners.international.eyebrow"]}
              </p>
              <h2 id="international-heading" {...reveal(1)} className="font-display mt-3 text-[2.375rem] font-normal leading-[1.05] sm:text-[2.875rem]">
                {w["partners.international.heading"]}
              </h2>
              <span aria-hidden="true" className="draw-line mt-5 block h-[3px] w-16 bg-[#48cae4]" />
            </header>
            <div className="mt-12">
              <PartnerWorld partners={international} />
            </div>
          </div>
        </section>
      )}

      {/* MISEREOR: photos of the work it funds */}
      {misereor && misereorPhotos.length > 0 && (
        <section id="misereor" aria-labelledby="misereor-heading" className="relative scroll-mt-4 overflow-hidden bg-white">
          <div className="mx-auto grid max-w-[1172px] items-center gap-12 px-4 py-[90px] lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:py-[110px]">
            <div>
              {misereor.badge && (
                <p {...reveal(0)} className="text-[0.75rem] font-bold uppercase tracking-[.18em] text-accent">
                  {misereor.badge}
                </p>
              )}
              {misereor.logo && (
                <span {...reveal(0)} className="mt-5 inline-flex h-20 items-center border border-[#d6e7f0] bg-white px-5 py-3 shadow-[0_18px_36px_-28px_rgba(0,30,70,.6)]">
                  <Img src={misereor.logo} alt={`${misereor.name} logo`} sizes="200px" className="h-full w-auto max-w-[180px] object-contain" />
                </span>
              )}
              <h2 id="misereor-heading" {...reveal(1)} className="font-display mt-5 text-[2.375rem] font-normal leading-[1.05] text-navy sm:text-[2.875rem]">
                {misereor.name}
              </h2>
              <span aria-hidden="true" className="draw-line mt-5 block h-[3px] w-16 bg-accent" />
              {misereor.place && <p className="mt-5 text-[0.875rem] font-semibold text-muted">{misereor.place}</p>}
              {misereor.description && (
                <p {...reveal(2)} className="mt-3 max-w-[48ch] text-[1rem] leading-[1.75] text-ink">
                  {misereor.description}
                </p>
              )}
            </div>
            <div {...reveal(1, "right")}>
              <FramedSlides images={misereorPhotos} label={misereor.name} />
            </div>
          </div>
        </section>
      )}

      {/* Local partners */}
      {local.length > 0 && (
        <section id="local" aria-labelledby="local-heading" className="relative scroll-mt-4 overflow-clip bg-[radial-gradient(120%_70%_at_85%_0%,#0a4d8f_0%,#002e6d_45%,#001d47_100%)] text-white">
          <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[60px] w-full text-[#001d47]">
            <path d="M0 0h1440v30c-140 40-300 54-460 36S700 10 560 24 240 90 0 70z" fill="currentColor" />
          </svg>
          <div className="relative mx-auto max-w-[1172px] px-4 pb-[90px] pt-[120px] lg:pb-[110px]">
            <header className="max-w-[720px]">
              <p {...reveal(0)} className="text-[0.75rem] font-bold uppercase tracking-[.18em] text-[#90e0ef]">
                {w["partners.local.eyebrow"]}
              </p>
              <h2 id="local-heading" {...reveal(1)} className="font-display mt-3 text-[2.375rem] font-normal leading-[1.05] sm:text-[2.875rem]">
                {w["partners.local.heading"]}
              </h2>
              <span aria-hidden="true" className="draw-line mt-5 block h-[3px] w-16 bg-[#48cae4]" />
            </header>
            <div className="mt-12">
              <PartnerWorld partners={local} map="rwanda" />
            </div>
          </div>
        </section>
      )}

      {/* Where we are going: section 5 of the document, unchanged */}
      <section id="where-we-are-going" aria-labelledby="going-heading" className="relative scroll-mt-4 overflow-hidden bg-deep text-white">
        <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[70px] w-full text-white">
          <path d="M0 0h1440v40c-120 30-240 46-360 30S840 20 720 34 480 96 360 92 120 50 0 60z" fill="currentColor" />
        </svg>
        <div className="relative mx-auto grid max-w-[1172px] gap-12 px-4 pb-[100px] pt-[150px] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
          <header>
            <p {...reveal(0)} className="text-[0.75rem] font-bold uppercase tracking-[.18em] text-[#90e0ef]">
              {w["partners.going.eyebrow"]}
            </p>
            <h2 id="going-heading" {...reveal(1)} className="font-display mt-3 text-[2.375rem] font-normal leading-[1.05] sm:text-[2.75rem]">
              {w["partners.going.heading"]}
            </h2>
            <span aria-hidden="true" className="draw-line mt-5 block h-[3px] w-16 bg-[#48cae4]" />
            <p {...reveal(2)} className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-[4rem] font-light leading-none text-[#48cae4]">{w["partners.going.number"]}</span>
              <span className="text-[0.84375rem] font-semibold leading-snug text-white/80">{w["partners.going.numberText"]}</span>
            </p>
          </header>
          <div className="space-y-6">
            {p.partnershipGoal.map((para, i) => (
              <p key={i} {...reveal(i + 1)} className={i === 0 ? "font-display text-[1.25rem] leading-[1.65] sm:text-[1.375rem]" : "text-[1rem] leading-[1.8] text-white/85"}>
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Become a partner */}
      <section id="become-a-partner" className="scroll-mt-4 bg-white">
        <div className="mx-auto flex max-w-[1172px] flex-wrap items-center justify-between gap-8 px-4 py-[80px]">
          <div className="max-w-[640px]">
            <Ruled>{w["partners.become.heading"]}</Ruled>
            <p className="mt-[26px] text-[0.90625rem] leading-[1.6] text-[#555555]">
              {w["partners.become.text"]}
            </p>
          </div>
          <Link href="/contact" className="btn-primary inline-flex min-h-11 items-center gap-4 px-7 text-[0.8125rem] font-semibold">
            <Chevron /> {w["partners.become.button"]}
          </Link>
        </div>
      </section>
    </>
  );
}
