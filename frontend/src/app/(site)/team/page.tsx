import type { Metadata } from "next";
import { KeyTeamCard, keyCardData } from "@/components/site/KeyTeamCard";
import { OrgChart } from "@/components/site/OrgChart";
import { FactsBand, OutlineLink, ProgramHero } from "@/components/site/ProgramLayout";
import { reveal } from "@/lib/reveal";
import { getPublicOr, getSite, getSiteImages, getWords } from "@/lib/server-api";
import { picturesOr } from "@/lib/site-images";
import { teamAnchor, teamCounts, type TeamCategory } from "@/lib/team-categories";
import type { TeamMember } from "@/lib/types";

export const metadata: Metadata = {
  title: "Our team",
  description:
    "The key technical team of the Hydraulic Programme of Ruhengeri Diocese: their technical expertise and areas of competence.",
};

/** The key technical team (Table 2 of the programme's profile), then the organisational chart. */
export default async function TeamPage() {
  const [site, team, pics, w] = await Promise.all([getSite(), getPublicOr<TeamMember[]>("/team", []), getSiteImages(), getWords()]);

  // The organisational chart links to /team#team-<box>: give that anchor to the first person in each box.
  const anchored = new Set<string>();
  const anchorFor = (m: TeamMember) => {
    if (!m.category || anchored.has(m.category)) return undefined;
    anchored.add(m.category);
    return teamAnchor(m.category as TeamCategory);
  };

  return (
    <>
      <ProgramHero
        title={w["team.header.title"]}
        subtitle={site.programName}
        place={w["team.header.place"]}
        text={w["team.header.text"]}
        images={picturesOr(pics, "team.header")}
      />

      <FactsBand
        facts={[
          { label: w["team.facts.staff"], value: w["team.facts.staffValue"], big: true },
          { label: w["team.facts.field"], value: w["team.facts.fieldValue"], big: true },
          { label: w["team.facts.since"], value: w["team.facts.sinceValue"], big: true },
        ]}
      />

      <section id="key-team" aria-labelledby="key-team-heading" className="relative scroll-mt-4 overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#e6f2f7_100%)]">
        <div className="mx-auto max-w-[1172px] px-4 py-20 lg:py-[100px]">
          <div>
            <p {...reveal(0)} className="text-[0.75rem] font-bold uppercase tracking-[.18em] text-accent">
              {w["team.keyTeam.eyebrow"]}
            </p>
            <h2 id="key-team-heading" {...reveal(1)} className="font-display mt-3 text-[2.375rem] font-normal leading-[1.05] text-navy sm:text-[2.875rem]">
              {w["team.keyTeam.heading"]}
            </h2>
            <span aria-hidden="true" className="draw-line mt-5 block h-[3px] w-16 bg-accent" />
          </div>

          {team.length === 0 ? (
            <p className="mt-14 text-muted">{w["team.keyTeam.empty"]}</p>
          ) : (
            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
              {team.map((m, i) => (
                <li key={m.id} id={anchorFor(m)} {...reveal(i % 3, "rise", 110)} className="key-team-item scroll-mt-6">
                  <KeyTeamCard member={keyCardData(m)} href={m.slug ? `/team/${m.slug}` : undefined} index={i} />
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section id="structure" aria-labelledby="structure-heading" className="scroll-mt-4 bg-white">
        <div className="mx-auto max-w-[1172px] border-t border-line px-4 py-20 lg:py-[100px]">
          <h2 id="structure-heading" {...reveal(0)} className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy sm:text-[2.375rem]">
            {w["team.structure.heading"]}
          </h2>
          <p {...reveal(1)} className="mt-5 max-w-[62ch] text-[0.96875rem] leading-[1.7] text-ink">
            {w["team.structure.text"]}
          </p>
          <OrgChart counts={teamCounts(team)} />
          <OutlineLink href="/contact">{w["team.structure.button"]}</OutlineLink>
        </div>
      </section>
    </>
  );
}
