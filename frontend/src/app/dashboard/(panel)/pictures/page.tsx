"use client";

import { useEffect, useState } from "react";
import { Loading, Notice, PageHead } from "@/components/dashboard/ui";
import { api, ApiError } from "@/lib/dashboard/api";
import { PlaceCard } from "@/components/dashboard/PlaceCard";
import { PLACES, type SiteImageRow } from "@/lib/site-images";

const PAGES = [...new Set(PLACES.map((p) => p.page))];

/**
 * Every picture place on the site, page by page: the header sliders and the single spots.
 * Staff add pictures (button or drag and drop), remove them, and change their order; the
 * public site shows the change straight away.
 */
export default function PicturesPage() {
  const [rows, setRows] = useState<SiteImageRow[] | null>(null);
  const [error, setError] = useState("");

  const load = () =>
    api<SiteImageRow[]>("/admin/site-images")
      .then(setRows)
      .catch((e: ApiError) => setError(e.message));

  useEffect(() => {
    api<SiteImageRow[]>("/admin/site-images")
      .then(setRows)
      .catch((e: ApiError) => setError(e.message));
  }, []);

  return (
    <>
      <PageHead
        light="Pictures &"
        bold="sliders."
        intro="Every picture on the site's pages, page by page. Add as many pictures as you like to a header slider; they fade from one to the next. Remove any picture, or move it earlier or later. Changes show on the public site straight away. A place with no pictures shows the programme's logo."
      />
      {error && (
        <div className="mt-6">
          <Notice kind="error">{error}</Notice>
        </div>
      )}
      {!rows ? (
        <Loading />
      ) : (
        <>
          <nav aria-label="Pages" className="mt-6 flex flex-wrap gap-2">
            {PAGES.map((p) => (
              <a key={p} href={`#page-${p.toLowerCase().replace(/\s+/g, "-")}`} className="inline-flex min-h-10 items-center border border-line bg-white px-4 text-[0.84375rem] font-semibold text-navy hover:border-navy">
                {p}
              </a>
            ))}
          </nav>
          {PAGES.map((page) => (
            <section key={page} id={`page-${page.toLowerCase().replace(/\s+/g, "-")}`} aria-labelledby={`h-${page}`} className="mt-10 scroll-mt-6">
              <h2 id={`h-${page}`} className="font-display border-b-2 border-accent pb-3 text-[1.5rem] font-medium text-navy">
                {page}
              </h2>
              <div className="mt-5 grid gap-5 xl:grid-cols-2">
                {PLACES.filter((p) => p.page === page).map((place) => (
                  <PlaceCard key={place.key} place={place} rows={rows.filter((r) => r.place === place.key && r.image)} onChange={load} onError={setError} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </>
  );
}
