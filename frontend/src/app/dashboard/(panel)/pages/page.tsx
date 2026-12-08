"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead } from "@/components/dashboard/ui";
import { Chevron } from "@/components/site/icons";
import { api } from "@/lib/dashboard/api";
import { SITE_PAGES, type SitePage } from "@/lib/dashboard/site-pages";
import { PLACEHOLDER, picturesOf, type SiteImageRow } from "@/lib/site-images";
import type { ProjectSummary } from "@/lib/types";

/** Dashboard → Pages: every page of the website as a tile; each opens its parts. */
export default function PagesScreen() {
  const [pictures, setPictures] = useState<SiteImageRow[]>([]);
  const [homePhoto, setHomePhoto] = useState<string | null>(null);

  useEffect(() => {
    api<SiteImageRow[]>("/admin/site-images").then(setPictures).catch(() => {});
    api<{ projects: ProjectSummary[] }>("/public/home")
      .then((h) => setHomePhoto(h.projects[0]?.coverImage ?? null))
      .catch(() => {});
  }, []);

  const photoOf = (page: SitePage) => (page.id === "home" ? homePhoto : page.place ? picturesOf(pictures, page.place)[0] : null) ?? PLACEHOLDER;

  return (
    <>
      <PageHead light="Your website," bold="page by page." intro="Choose a page to see all its parts in order, with their pictures and words, and change any of them." />
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {SITE_PAGES.map((page) => (
          <li key={page.id} className="flex flex-col bg-white shadow-[0_1px_0_rgba(0,0,0,.04)]">
            <Link href={`/dashboard/pages/${page.id}`} className="lift-card block flex-1">
              <span className="relative block aspect-[16/9] overflow-hidden bg-navy">
                <img src={photoOf(page)} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 bg-white/90 px-2 py-0.5 text-[0.75rem] font-semibold text-navy">
                  {page.parts.length} parts
                </span>
              </span>
              <span className="block p-5">
                <span className="font-display block text-[1.375rem] text-navy">{page.name}</span>
                <span className="mt-1 block text-[0.84375rem] leading-[1.45] text-muted">{page.about}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-[0.84375rem] font-semibold text-accent">
                  See and change its parts <Chevron size={9} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
