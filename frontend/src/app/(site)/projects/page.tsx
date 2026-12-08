import type { Metadata } from "next";
import { WithPageNav } from "@/components/site/PageNav";
import { FactsBand, FramedPhoto, OutlineLink, ProgramHero } from "@/components/site/ProgramLayout";
import { STATUS_LABEL } from "@/lib/format";
import { imageOr } from "@/lib/illustrations";
import { getPublicOr, getSite, getSiteImages, getWords } from "@/lib/server-api";
import type { Words } from "@/lib/page-text";
import { picturesOr } from "@/lib/site-images";
import type { ProjectSummary } from "@/lib/types";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Water supply systems, hygiene and sanitation, and environmental protection projects of the Hydraulic Programme in Musanze, Gakenke, Burera and Nyabihu.",
};

/** Projects page in the style of ALU's programme page: photo header, facts band, then one
 *  section per project, all in the same design (text and a framed photo, sides alternating). */
export default async function ProjectsPage() {
  const [projects, site, pics, w] = await Promise.all([getPublicOr<ProjectSummary[]>("/projects", []), getSite(), getSiteImages(), getWords()]);
  const count = (s: ProjectSummary["status"]) => projects.filter((p) => p.status === s).length;

  return (
    <>
      <ProgramHero
        title={w["projects.header.title"]}
        subtitle={site.programName}
        place={w["projects.header.place"]}
        text={w["projects.header.text"]}
        images={picturesOr(pics, "projects.header")}
      />

      {projects.length === 0 ? (
        <p className="mx-auto max-w-[1172px] px-4 py-24 text-muted">{w["projects.list.empty"]}</p>
      ) : (
        <WithPageNav
          items={projects.map((p) => ({ id: p.slug, label: p.title }))}
          action={{ href: "/contact", label: w["projects.header.support"] }}
        >
          <FactsBand
            facts={[
              { label: w["projects.facts.areas"], value: String(projects.length), big: true },
              { label: w["projects.facts.ongoing"], value: String(count("ongoing")), big: true },
              { label: w["projects.facts.completed"], value: String(count("completed")), big: true },
            ]}
          />

          {/* Every project in the same design: text and a framed photo, sides alternating */}
          {projects.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <section key={p.id} id={p.slug} className={`scroll-mt-6 ${flip ? "bg-mist" : "bg-white"}`}>
                <div className="mx-auto grid max-w-[1172px] items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:gap-20 lg:py-[100px]">
                  <div className={flip ? "lg:order-2" : ""}>
                    <ProjectText project={p} w={w} />
                  </div>
                  <FramedPhoto
                    src={imageOr(p.coverImage)}
                    side={flip ? "left" : "right"}
                    label={{ title: STATUS_LABEL[p.status], text: p.location || w["projects.list.defaultPlace"] }}
                  />
                </div>
              </section>
            );
          })}
        </WithPageNav>
      )}
    </>
  );
}

function ProjectText({ project: p, w }: { project: ProjectSummary; w: Words }) {
  return (
    <>
      <h2 className="font-display text-[2rem] font-normal leading-[1.05] text-navy sm:text-[2.25rem]">{p.title}</h2>
      {p.summary && <p className="mt-6 max-w-[54ch] text-[0.96875rem] leading-[1.65] text-ink">{p.summary}</p>}
      <dl className="mt-7 grid max-w-[420px] grid-cols-2 gap-6 border-y border-[#bcd6e3] py-4 text-[0.84375rem] text-navy">
        <div>
          <dt className="text-muted">{w["projects.list.where"]}</dt>
          <dd className="mt-1 font-semibold">{p.location || w["projects.list.defaultPlace"]}</dd>
        </div>
        <div>
          <dt className="text-muted">{w["projects.list.status"]}</dt>
          <dd className="mt-1 font-semibold">{STATUS_LABEL[p.status]}</dd>
        </div>
      </dl>
      <OutlineLink href={`/projects/${p.slug}`}>{w["projects.list.button"]}</OutlineLink>
    </>
  );
}
