"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PagePartPreview } from "./PagePartPreview";
import { btnPrimary, Loading, Notice, PageHead } from "./ui";
import { Chevron } from "@/components/site/icons";
import { api, ApiError } from "@/lib/dashboard/api";
import { partHref, sitePage } from "@/lib/dashboard/site-pages";
import { wordsFrom, wordsOfPart, type Words } from "@/lib/page-text";
import type { SiteImageRow } from "@/lib/site-images";
import type { SiteInfo } from "@/lib/types";

/** One page of the website in the dashboard: its parts from top to bottom, each with a preview and Edit. */
export function PageParts({ pageId }: { pageId: string }) {
  const page = sitePage(pageId)!;
  const [data, setData] = useState<{ site: SiteInfo; words: Words; pictures: SiteImageRow[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api<SiteInfo>("/admin/site"), api<Record<string, string>>("/admin/page-text"), api<SiteImageRow[]>("/admin/site-images")])
      .then(([site, saved, pictures]) => setData({ site, words: wordsFrom(saved), pictures }))
      .catch((e: ApiError) => setError(e.message));
  }, []);

  return (
    <>
      <PageHead
        light={page.name}
        bold="page"
        back={{ href: "/dashboard/pages", label: "All pages" }}
        intro="The parts of this page from top to bottom, as visitors see them. Choose Edit to change a part's pictures and words."
        action={
          <Link href={page.path} target="_blank" className="inline-flex min-h-10 items-center gap-2 text-[0.8125rem] font-semibold text-accent">
            Open the page <Chevron size={9} />
          </Link>
        }
      />
      {!data ? (
        error ? <div className="mt-6"><Notice kind="error">{error}</Notice></div> : <Loading />
      ) : (
        <ol className="mt-8 space-y-5">
          {page.parts.map((part) => (
            <li key={part.id} className="grid gap-5 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:p-6">
              <div className="flex flex-col">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent">Part {part.number}</p>
                <h2 className="font-display mt-1 text-[1.5rem] leading-[1.15] text-navy">{part.name}</h2>
                <p className="mt-2 text-[0.875rem] leading-[1.5] text-muted">{part.about}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                  <Link href={`/dashboard/pages/${page.id}/${part.id}`} className={btnPrimary}>
                    <Chevron /> Edit this part
                  </Link>
                  <a href={partHref(page, part)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-[0.8125rem] font-semibold text-accent underline">
                    See it on the website
                  </a>
                </div>
              </div>
              <PagePartPreview
                compact
                defs={wordsOfPart(part.id, page.id)}
                words={data.words}
                fields={part.fields.map((f) => ({ label: f.label, value: String(data.site[f.name] ?? "") }))}
                pictures={part.place ? data.pictures.filter((r) => r.place === part.place && r.image).map((r) => r.image!) : []}
              />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
