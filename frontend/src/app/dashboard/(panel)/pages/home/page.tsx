"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PartPreview } from "@/components/dashboard/PartPreview";
import { btnPrimary, Loading, Notice, PageHead } from "@/components/dashboard/ui";
import { Chevron } from "@/components/site/icons";
import { api, ApiError } from "@/lib/dashboard/api";
import { HOME_PARTS, partPhoto } from "@/lib/dashboard/home-parts";
import { wordsFrom, type Words } from "@/lib/page-text";
import type { SiteImageRow } from "@/lib/site-images";
import type { NewsSummary, ProjectSummary, SiteInfo, TeamMember } from "@/lib/types";

interface Loaded {
  site: SiteInfo;
  words: Words;
  pictures: SiteImageRow[];
  projects: ProjectSummary[];
  news: NewsSummary[];
  team: TeamMember[];
}

/** Dashboard → Pages → Home: every part of the home page in website order, each with a preview and Edit. */
export default function HomePartsScreen() {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api<SiteInfo>("/admin/site"),
      api<Record<string, string>>("/admin/page-text"),
      api<SiteImageRow[]>("/admin/site-images"),
      api<{ projects: ProjectSummary[]; news: NewsSummary[] }>("/public/home"),
      api<TeamMember[]>("/public/team"),
    ])
      .then(([site, saved, pictures, home, team]) => setData({ site, words: wordsFrom(saved), pictures, projects: home.projects, news: home.news, team }))
      .catch((e: ApiError) => setError(e.message));
  }, []);

  return (
    <>
      <PageHead
        light="Home"
        bold="page"
        back={{ href: "/dashboard/pages", label: "All pages" }}
        intro="The parts of the home page from top to bottom, as visitors see them. Choose Edit to change a part's words and pictures."
        action={
          <Link href="/" target="_blank" className="inline-flex min-h-10 items-center gap-2 text-[0.8125rem] font-semibold text-accent">
            Open the home page <Chevron size={9} />
          </Link>
        }
      />
      {!data ? (
        error ? <div className="mt-6"><Notice kind="error">{error}</Notice></div> : <Loading />
      ) : (
        <ol className="mt-8 space-y-5">
          {HOME_PARTS.map((part) => (
            <li key={part.id} className="grid gap-5 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:p-6">
              <div className="flex flex-col">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent">Part {part.number}</p>
                <h2 className="font-display mt-1 text-[1.5rem] leading-[1.15] text-navy">{part.name}</h2>
                <p className="mt-2 text-[0.875rem] leading-[1.5] text-muted">{part.about}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                  <Link href={`/dashboard/pages/home/${part.id}`} className={btnPrimary}>
                    <Chevron /> Edit this part
                  </Link>
                  <a href={`/#${part.anchor}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-[0.8125rem] font-semibold text-accent underline">
                    See it on the website
                  </a>
                </div>
              </div>
              <PartPreview part={part} site={data.site} words={data.words} photo={partPhoto(part, data)} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
