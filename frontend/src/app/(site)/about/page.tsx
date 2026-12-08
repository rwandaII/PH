import type { Metadata } from "next";
import Link from "next/link";
import { WithPageNav, type PageNavItem } from "@/components/site/PageNav";
import { DarkBand, FactsBand, FramedPhoto, FramedSlides, ProgramHero } from "@/components/site/ProgramLayout";
import { servicesFrom, type ServiceRow } from "@/lib/services";
import { KeyTeamCard, keyCardData } from "@/components/site/KeyTeamCard";
import { Achievements, Approaches, TargetGroups } from "@/components/site/about/ProfileSections";
import { OrgChart } from "@/components/site/OrgChart";
import { teamCounts } from "@/lib/team-categories";
import { reveal } from "@/lib/reveal";
import { Pin } from "@/components/site/icons";
import { lines, paragraphs } from "@/lib/format";
import { imageOr } from "@/lib/illustrations";
import { getPublicOr, getSite, getSiteImages, getWords } from "@/lib/server-api";
import { fill } from "@/lib/page-text";
import { profileFrom } from "@/lib/words/profile-words";
import { picturesOr } from "@/lib/site-images";
import type { TeamMember } from "@/lib/types";

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

export const metadata: Metadata = {
  title: "About",
  description:
    "Who we are: the Hydraulic Programme of the Catholic Diocese of Ruhengeri, its mission, vision, objectives, services, where we work, achievements and team.",
};

/** About, laid out like ALU's programme page: photo header, facts band, then the sections. */
export default async function AboutPage() {
  const [site, team, serviceRows, pics, w] = await Promise.all([
    getSite(),
    getPublicOr<TeamMember[]>("/team", []),
    getPublicOr<ServiceRow[]>("/services", []),
    getSiteImages(),
    getWords(),
  ]);
  // Words staff can change (Dashboard → Pages → About) and the profile texts with their changes.
  const p = profileFrom(w);
  const SERVICES = servicesFrom(serviceRows);
  const about = paragraphs(site.aboutText);
  const objectives = lines(site.specificObjectives);
  const coreDistricts = lines(site.coreDistricts, /,/);
  const otherDistricts = lines(site.otherDistricts, /,/);
  // Photos beside "Who we are" and behind the mission (Dashboard → Pictures & sliders).
  const whoPhotos = picturesOr(pics, "about.portrait");
  const missionPhotos = picturesOr(pics, "about.mission", [imageOr(null)]);

  // A preview of the key technical team, in its order; the whole team is on /team.
  const teamPreview = team.slice(0, 3);

  // The main sections only, so the page menu stays short.
  const nav: PageNavItem[] = [{ id: "who", label: w["about.who.heading"] }];
  if (site.mission || site.vision) nav.push({ id: "mission", label: "Mission and vision" });
  nav.push(
    { id: "services", label: w["about.services.heading"] },
    { id: "target-groups", label: w["about.targets.heading"] },
    { id: "achievements", label: w["about.achievements.heading"] },
    { id: "approaches", label: w["about.approaches.heading"] },
  );
  if (team.length > 0) nav.push({ id: "team", label: w["about.team.heading"] });

  return (
    <>
      <ProgramHero
        title={w["about.header.title"]}
        subtitle={site.programName}
        place={w["about.header.place"]}
        text={site.heroText || site.tagline}
        images={picturesOr(pics, "about.header")}
      />

      <WithPageNav items={nav} action={{ href: "/contact", label: w["about.header.contact"] }} compact>
        <FactsBand
          facts={[
            { label: w["about.facts.since"], value: w["about.facts.sinceValue"], big: true },
            { label: w["about.facts.districts"], value: String(coreDistricts.length || 4), big: true },
            { label: w["about.facts.domains"], value: String(SERVICES.length), big: true },
          ]}
        />

        <section id="who" className="scroll-mt-6 bg-white">
          <div className="mx-auto grid max-w-[1172px] items-center gap-12 px-4 py-20 lg:grid-cols-[minmax(0,1fr)_500px] lg:gap-16 lg:py-[110px]">
            <div>
              <h2 className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">{w["about.who.heading"]}</h2>
              {about.length > 0 ? (
                about.map((p, i) => (
                  <p key={i} className={`max-w-[60ch] text-[0.9375rem] leading-[1.7] text-ink ${i === 0 ? "mt-7" : "mt-4"}`}>
                    {p}
                  </p>
                ))
              ) : (
                <p className="mt-7 text-muted">{w["about.who.empty"]}</p>
              )}
            </div>
            <div {...reveal(1, "right")}>
              <FramedSlides images={whoPhotos} label={w["about.who.heading"]} />
            </div>
          </div>
        </section>

        {(site.mission || site.vision) && (
          <DarkBand id="mission" images={missionPhotos}>
            {site.mission && (
              <>
                <h2 className="font-display text-[2.125rem] font-normal leading-[1.05]">{w["about.mission.missionHeading"]}</h2>
                <p className="mt-5 max-w-[54ch] text-[0.96875rem] leading-[1.65] text-white/90">{site.mission}</p>
              </>
            )}
            {site.vision && (
              <>
                <h2 className={`font-display text-[2.125rem] font-normal leading-[1.05] ${site.mission ? "mt-14" : ""}`}>{w["about.mission.visionHeading"]}</h2>
                <p className="mt-5 max-w-[54ch] text-[0.96875rem] leading-[1.65] text-white/90">{site.vision}</p>
              </>
            )}
          </DarkBand>
        )}

        {(site.generalObjective || objectives.length > 0) && (
          <section id="objectives" aria-labelledby="objectives-heading" className="scroll-mt-6 bg-white">
            <div className="mx-auto max-w-[1172px] px-4 py-20 lg:py-[100px] lg:pr-[300px]">
              <h2 id="objectives-heading" className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">
                {w["about.objectives.heading"]}
              </h2>
              {site.generalObjective && (
                <>
                  <h3 className="mt-8 text-[0.875rem] font-semibold text-accent">{w["about.objectives.general"]}</h3>
                  <p className="mt-4 max-w-[62ch] border-t border-accent pt-5 text-[0.9375rem] leading-[1.6] text-ink">{site.generalObjective}</p>
                </>
              )}
              {objectives.length > 0 && (
                <>
                  <h3 className="mt-10 text-[0.875rem] font-semibold text-accent">{w["about.objectives.specific"]}</h3>
                  <ol className="mt-4 grid gap-x-10 sm:grid-cols-2">
                    {objectives.map((o, i) => (
                      <li key={i} className="flex gap-5 border-t border-accent py-5">
                        <span className="font-display w-10 shrink-0 text-[1.875rem] font-light leading-none text-accent">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-[0.9375rem] leading-[1.6] text-ink">{o}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </section>
        )}

        {/* Our services in full; the Home page columns link to each one here */}
        <section id="services" aria-labelledby="services-heading" className="scroll-mt-6 bg-mist">
          <div className="mx-auto max-w-[1172px] px-4 pt-20 lg:pt-[100px]">
            <h2 id="services-heading" className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">
              {w["about.services.heading"]}
            </h2>
            <p className="mt-4 max-w-[62ch] text-[0.96875rem] leading-[1.65] text-ink">
              {fill(w["about.services.text"], { count: NUMBER_WORDS[SERVICES.length] ?? SERVICES.length })}
            </p>
          </div>
          {SERVICES.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <div key={s.slug} id={`service-${s.slug}`} className="scroll-mt-6">
                <div className="mx-auto grid max-w-[1172px] items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:gap-20 lg:py-20">
                  <div className={flip ? "lg:order-2" : ""}>
                    <h3 className="font-display text-[1.75rem] font-normal leading-[1.1] text-navy sm:text-[2rem]">{s.title}</h3>
                    {s.details.map((d, j) => (
                      <p key={j} className={`max-w-[60ch] text-[0.96875rem] leading-[1.7] text-ink ${j === 0 ? "mt-5" : "mt-3"}`}>
                        {d}
                      </p>
                    ))}
                    <h4 className="mt-7 text-[0.875rem] font-semibold text-navy">{w["about.services.includes"]}</h4>
                    <ul className="mt-3 grid max-w-[520px] gap-x-8 sm:grid-cols-2">
                      {s.includes.map((item) => (
                        <li key={item} className="border-b border-accent py-2 text-[0.875rem] text-ink">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <FramedPhoto src={s.photo} side={flip ? "left" : "right"} label={{ title: w["about.services.photoLabel"], text: s.title }} />
                </div>
              </div>
            );
          })}
        </section>

        <TargetGroups w={w} p={p} />

        {(coreDistricts.length > 0 || otherDistricts.length > 0) && (
          <section id="areas" aria-labelledby="areas-heading" className="scroll-mt-6 bg-white">
            <div className="mx-auto max-w-[1172px] px-4 py-20 lg:py-[100px]">
              <h2 id="areas-heading" {...reveal(0)} className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">
                {w["about.areas.heading"]}
              </h2>
              <div {...reveal(1)} className="relative mt-10 overflow-hidden bg-[radial-gradient(120%_90%_at_10%_0%,#0a4d8f_0%,#002e6d_50%,#001d47_100%)] px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[45%] opacity-40 [background-image:url(/patterns/cubes.svg)] [background-size:24.25px_42px] [mask-image:linear-gradient(90deg,transparent,black_70%)]"
                />
                <svg aria-hidden="true" viewBox="0 0 1440 200" preserveAspectRatio="none" className="water-drift pointer-events-none absolute inset-x-0 bottom-0 h-[120px] w-[110%] text-[#48cae4] opacity-[.12]">
                  <path d="M0 80c160-50 320-50 480 0s320 50 480 0 320-50 480 0v120H0z" fill="currentColor" />
                </svg>
                {coreDistricts.length > 0 && (
                  <div className="relative">
                    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
                      <div>
                        <h3 className="font-display text-[1.75rem] font-normal leading-[1.1] sm:text-[2.125rem]">{w["about.areas.main"]}</h3>
                        <p className="mt-2 flex items-center gap-2.5 text-[0.875rem] font-semibold text-[#90e0ef]">
                          <Pin className="h-[16px] w-auto" />
                          {w["about.areas.region"]}
                        </p>
                      </div>
                      <span className="font-display text-[3.5rem] font-light leading-none text-[#48cae4] sm:text-[4.5rem]" aria-hidden="true">
                        {String(coreDistricts.length).padStart(2, "0")}
                      </span>
                    </div>
                    <span aria-hidden="true" className="draw-line mt-6 block h-[3px] w-16 bg-[#48cae4]" />
                    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {coreDistricts.map((d, i) => (
                        <li
                          key={d}
                          {...reveal(i, "pop", 90)}
                          className="group relative overflow-hidden border border-white/15 bg-white/[.06] px-5 pb-5 pt-4 transition-[transform,background-color,border-color] duration-500 hover:-translate-y-1 hover:border-[#48cae4]/70 hover:bg-white/[.12]"
                        >
                          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-[#48cae4] transition-transform duration-500 group-hover:scale-x-100" />
                          <span className="flex items-center justify-between">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#48cae4]/15 text-[#48cae4]">
                              <Pin className="h-[20px] w-auto" />
                            </span>
                            <span className="font-display text-[1.375rem] font-light text-white/35">{String(i + 1).padStart(2, "0")}</span>
                          </span>
                          <span className="font-display mt-5 block text-[1.5rem] leading-[1.15]">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {otherDistricts.length > 0 && (
                  <div className={`relative flex flex-wrap items-center gap-x-4 gap-y-3 ${coreDistricts.length > 0 ? "mt-10 border-t border-white/20 pt-7" : ""}`}>
                    <h3 className="text-[0.8125rem] font-bold uppercase tracking-[.14em] text-[#90e0ef]">{w["about.areas.also"]}</h3>
                    <ul className="flex flex-wrap gap-2">
                      {otherDistricts.map((d) => (
                        <li key={d} className="rounded-full border border-white/30 px-4 py-1.5 text-[0.875rem] font-semibold">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <Achievements w={w} p={p} />
        <Approaches w={w} p={p} />

        <section id="structure" aria-labelledby="structure-heading" className="scroll-mt-6 bg-white">
          <div className="mx-auto max-w-[1172px] border-t border-line px-4 py-20 lg:py-[100px]">
            <h2 id="structure-heading" {...reveal(0)} className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">
              {w["about.structure.heading"]}
            </h2>
            <OrgChart counts={teamCounts(team)} />
          </div>
        </section>

        {team.length > 0 && (
          <section id="team" aria-labelledby="team-heading" className="relative scroll-mt-6 overflow-hidden bg-navy text-white">
            <span aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <span aria-hidden="true" className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-white/5" />
            <div className="relative mx-auto max-w-[1172px] px-4 py-20 lg:py-[100px]">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <h2 id="team-heading" {...reveal(0)} className="font-display text-[2.125rem] font-normal leading-[1.05] sm:text-[2.375rem]">
                    {w["about.team.heading"]}
                  </h2>
                  <p {...reveal(1)} className="mt-4 max-w-[56ch] text-[0.96875rem] leading-[1.65] text-white/85">
                    {w["about.team.text"]}
                  </p>
                </div>
                <Link
                  href="/team"
                  {...reveal(2)}
                  className="btn-primary inline-flex min-h-12 items-center gap-3 px-7 text-[0.875rem] font-semibold"
                >
                  {w["about.team.button"]}
                </Link>
              </div>
              <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {teamPreview.map((m, i) => (
                  <li key={m.id} {...reveal(i, "rise", 100)} className="key-team-item text-ink">
                    <KeyTeamCard member={keyCardData(m)} href={m.slug ? `/team/${m.slug}` : undefined} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

      </WithPageNav>
    </>
  );
}
