import type { Metadata } from "next";
import { GalleryBrowser } from "@/components/site/GalleryBrowser";
import { FactsBand, ProgramHero } from "@/components/site/ProgramLayout";
import { getPublicOr, getSite, getSiteImages, getWords } from "@/lib/server-api";
import { picturesOr } from "@/lib/site-images";
import type { GalleryAlbum } from "@/lib/types";

export const metadata: Metadata = {
  title: "Photo gallery",
  description:
    "Photos of water systems, trainings, schools and communities from the Hydraulic Programme of Ruhengeri Diocese.",
};

/** Every photo from the program's stories and projects, with what each one is about. */
export default async function GalleryPage() {
  const [albums, site, pics, w] = await Promise.all([getPublicOr<GalleryAlbum[]>("/gallery", []), getSite(), getSiteImages(), getWords()]);
  const total = albums.reduce((n, a) => n + a.photos.length, 0);

  return (
    <>
      <ProgramHero
        title={w["gallery.header.title"]}
        subtitle={site.programName}
        place={w["gallery.header.place"]}
        text={w["gallery.header.text"]}
        images={picturesOr(pics, "gallery.header", [...new Set(albums.flatMap((a) => a.photos))].slice(0, 6))}
      />
      <FactsBand
        facts={[
          { label: w["gallery.facts.photos"], value: String(total), big: true },
          { label: w["gallery.facts.stories"], value: String(albums.filter((a) => a.kind === "news").length), big: true, stories: true },
          { label: w["gallery.facts.projects"], value: String(albums.filter((a) => a.kind === "project").length), big: true },
        ].filter((f) => !f.stories || f.value !== "0")}
      />
      <section className="bg-white">
        <div className="mx-auto max-w-[1172px] px-4 py-16 lg:py-24">
          {albums.length === 0 ? <p className="text-muted">{w["gallery.albums.empty"]}</p> : <GalleryBrowser albums={albums} />}
        </div>
      </section>
    </>
  );
}
