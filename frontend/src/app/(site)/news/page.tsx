import { Img } from "@/components/site/Img";
import type { Metadata } from "next";
import Link from "next/link";
import { Chevron } from "@/components/site/icons";
import { WithPageNav } from "@/components/site/PageNav";
import { PhotoViewer } from "@/components/site/PhotoViewer";
import { formatDate } from "@/lib/format";
import { imageOr } from "@/lib/illustrations";
import { getPublicOr, getSiteImages, getWords } from "@/lib/server-api";
import { picturesOr } from "@/lib/site-images";
import { HeaderSlides } from "@/components/site/HeaderSlides";
import { VideoPlayer } from "@/components/site/VideoPlayer";
import { hasVideo } from "@/lib/video";
import type { GalleryAlbum, NewsSummary } from "@/lib/types";

export const metadata: Metadata = {
  title: "News",
  description:
    "News from the field: stories about water, hygiene and sanitation, young people and the environment in north-western Rwanda.",
};

interface NewsPage {
  items: NewsSummary[];
  page: number;
  pages: number;
  total: number;
}

type Props = { searchParams: Promise<{ page?: string }> };

/** News: the latest story as a full-photo cover, then every story, then a strip of photos. */
export default async function NewsListPage({ searchParams }: Props) {
  const requested = Math.max(1, Number((await searchParams).page) || 1);
  const [data, gallery, pics, w] = await Promise.all([
    getPublicOr<NewsPage>(`/news?page=${requested}`, { items: [], page: 1, pages: 1, total: 0 }),
    getPublicOr<GalleryAlbum[]>("/gallery", []),
    getSiteImages(),
    getWords(),
  ]);
  const photoCount = new Map(gallery.map((a) => [a.href, a.photos.length]));
  const lead = data.page === 1 ? data.items[0] : undefined;
  const rest = lead ? data.items.slice(1) : data.items;
  const strip = [...new Set(gallery.filter((a) => a.kind === "news").flatMap((a) => a.photos))].slice(0, 6);
  const count = (slug: string) => photoCount.get(`/news/${slug}`) ?? 0;
  const videos = data.items.filter(hasVideo);

  return (
    <>
      {lead ? (
        /* Cover story */
        <section className="relative flex min-h-[560px] items-end overflow-hidden bg-navy text-white lg:min-h-[660px]">
          <HeaderSlides images={picturesOr(pics, "news.header", [imageOr(lead.coverImage), ...data.items.slice(1).map((n) => n.coverImage).filter((c): c is string => !!c)].slice(0, 5))} controlsClassName="bottom-5 right-5" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,29,71,.92)_0%,rgba(0,29,71,.7)_45%,rgba(0,29,71,.15)_80%),linear-gradient(0deg,rgba(0,29,71,.6),transparent_50%)]" />
          <div className="banner-in relative mx-auto w-full max-w-[1172px] px-4 pb-16 pt-28 lg:pb-[120px]">
            <p className="text-[0.875rem] font-semibold text-sky">{w["news.header.title"]}</p>
            <h1 className="font-display mt-3 max-w-[18ch] text-[2.375rem] font-normal leading-[1.06] sm:text-[3.375rem]">
              <Link href={`/news/${lead.slug}`} className="hover:text-sky">
                {lead.title}
              </Link>
            </h1>
            {lead.excerpt && <p className="mt-5 max-w-[52ch] text-[1rem] leading-[1.6] text-white/90">{lead.excerpt}</p>}
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[0.84375rem] text-white/75">
              <span>{formatDate(lead.publishedAt)}</span>
              {count(lead.slug) > 0 && <span>{count(lead.slug)} photos</span>}
            </p>
            <Link
              href={`/news/${lead.slug}`}
              className="mt-8 inline-flex min-h-12 items-center gap-3 bg-white px-7 text-[0.875rem] font-semibold text-navy transition-colors hover:bg-sky"
            >
              {w["news.header.read"]} <Chevron size={10} />
            </Link>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden bg-navy text-white">
          <div className="relative mx-auto max-w-[1172px] px-4 pb-16 pt-20">
            <h1 className="font-display text-[2.75rem] font-normal leading-[1.05]">{w["news.header.title"]}</h1>
            {data.items.length > 0 && <p className="mt-3 text-white/80">Page {data.page} of {data.pages}</p>}
          </div>
        </section>
      )}

      {data.items.length === 0 ? (
        /* No stories yet: say so plainly and point to the rest of the site. Stories published in
           the dashboard (Dashboard → News) appear here straight away. */
        <section className="bg-white">
          <div className="mx-auto max-w-[1172px] px-4 py-20 sm:py-24">
            <h2 className="font-display text-[1.75rem] font-normal leading-[1.2] text-navy sm:text-[2rem]">{w["news.empty.heading"]}</h2>
            <p className="mt-4 max-w-[60ch] text-[1rem] leading-[1.65] text-ink">
              {w["news.empty.text"]}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="btn-primary inline-flex min-h-12 items-center gap-3 px-6 text-[0.875rem] font-semibold">
                {w["news.empty.projects"]} <Chevron size={10} />
              </Link>
              <Link href="/gallery" className="inline-flex min-h-12 items-center gap-3 border border-accent px-6 text-[0.875rem] font-semibold text-accent transition-colors hover:bg-accent hover:text-white">
                {w["news.empty.gallery"]}
              </Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center gap-3 border border-accent px-6 text-[0.875rem] font-semibold text-accent transition-colors hover:bg-accent hover:text-white">
                {w["news.empty.contact"]}
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <WithPageNav
          items={[
            { id: "stories", label: w["news.stories.all"] },
            ...(videos.length > 0 ? [{ id: "videos", label: `Videos (${videos.length})` }] : []),
            ...(strip.length > 0 ? [{ id: "photos", label: w["news.stories.gallery"] }] : []),
          ]}
          action={{ href: "/contact", label: w["news.stories.share"] }}
        >
          <section id="stories" className="scroll-mt-6 bg-white">
            <div className="mx-auto max-w-[1172px] px-4 py-16 lg:py-24 lg:pr-[300px]">
              <h2 className="font-display text-[2rem] font-normal leading-[1.1] text-navy sm:text-[2.375rem]">{lead ? w["news.stories.more"] : w["news.stories.all"]}</h2>
              <p className="mt-2 text-[0.9375rem] text-muted">
                {data.total} {data.total === 1 ? "story" : "stories"} about water, hygiene, young people and the environment.
              </p>

              {rest.length === 0 ? (
                <p className="mt-8 text-muted">{w["news.stories.moreSoon"]}</p>
              ) : (
                <ul className="mt-12 space-y-14">
                  {rest.map((n, i) => (
                    <li key={n.id}>
                      <Link href={`/news/${n.slug}`} className={`zoom-host group grid items-center gap-6 sm:gap-10 ${i % 2 ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" : "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"}`}>
                        <span className={`zoom relative block overflow-hidden ${i % 2 ? "sm:order-2" : ""}`}>
                          <Img src={imageOr(n.coverImage)} alt="" loading="lazy" className="block aspect-[4/3] w-full object-cover" />
                          <span className="absolute bottom-3 left-3 flex gap-1.5">
                            {hasVideo(n) && (
                              <span className="inline-flex items-center gap-1.5 bg-accent px-2.5 py-1 text-[0.75rem] font-semibold text-white">
                                <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true">
                                  <path d="M1 1l7 4-7 4z" fill="currentColor" />
                                </svg>
                                Video
                              </span>
                            )}
                            {count(n.slug) > 1 && <span className="bg-navy/85 px-2.5 py-1 text-[0.75rem] font-semibold text-white">{count(n.slug)} photos</span>}
                          </span>
                        </span>
                        <span className="block">
                          <span className="block text-[0.8125rem] text-muted">{formatDate(n.publishedAt)}</span>
                          <span className="font-display mt-2 block text-[1.5rem] leading-[1.18] text-navy transition-colors group-hover:text-accent sm:text-[1.6875rem]">
                            {n.title}
                          </span>
                          {n.excerpt && <span className="mt-3 block text-[0.9375rem] leading-[1.65] text-ink">{n.excerpt}</span>}
                          <span className="mt-4 inline-flex items-center gap-2.5 text-[0.875rem] font-semibold text-accent">
                            {w["news.header.read"]} <Chevron size={10} />
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {data.pages > 1 && (
                <nav aria-label="Pagination" className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#bcd6e3] pt-6 text-[0.875rem]">
                  {data.page > 1 && (
                    <Link href={`/news?page=${data.page - 1}`} className="font-semibold text-accent hover:text-accent-dark">
                      Newer stories
                    </Link>
                  )}
                  {data.page < data.pages && (
                    <Link href={`/news?page=${data.page + 1}`} className="font-semibold text-accent hover:text-accent-dark">
                      Older stories
                    </Link>
                  )}
                  <span className="text-muted">
                    Page {data.page} of {data.pages}
                  </span>
                </nav>
              )}
            </div>
          </section>

          {videos.length > 0 && (
            <section id="videos" aria-labelledby="videos-heading" className="scroll-mt-6 bg-mist">
              <div className="mx-auto max-w-[1172px] px-4 py-16 lg:py-24 lg:pr-[300px]">
                <h2 id="videos-heading" className="font-display text-[2rem] font-normal leading-[1.1] text-navy sm:text-[2.25rem]">
                  Videos
                </h2>
                <p className="mt-2 text-[0.9375rem] text-muted">{w["news.stories.videos"]}</p>
                <ul className="mt-10 grid gap-10 md:grid-cols-2">
                  {videos.map((n) => (
                    <li key={n.id} className="lift-card bg-white p-3 pb-5">
                      <VideoPlayer file={n.videoFile} link={n.videoFile ? undefined : n.videoUrl} poster={n.coverImage} title={n.title} />
                      <Link href={`/news/${n.slug}`} className="mt-4 block px-2">
                        <span className="block text-[0.78125rem] text-muted">{formatDate(n.publishedAt)}</span>
                        <span className="font-display mt-1 block text-[1.25rem] leading-[1.25] text-navy hover:text-accent">{n.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {strip.length > 0 && (
            <section id="photos" className="scroll-mt-6 bg-navy text-white">
              <div className="mx-auto max-w-[1172px] px-4 py-16 lg:py-24 lg:pr-[300px]">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <h2 className="font-display text-[2rem] font-normal leading-[1.1] sm:text-[2.25rem]">{w["news.stories.gallery"]}</h2>
                  <Link href="/gallery" className="inline-flex min-h-11 items-center gap-3 border border-white/70 px-5 text-[0.875rem] font-semibold hover:bg-white hover:text-navy">
                    Open the photo gallery <Chevron size={10} />
                  </Link>
                </div>
                <div className="mt-8">
                  <PhotoViewer photos={strip} label="Photos from the news" layout="even" dark />
                </div>
              </div>
            </section>
          )}
        </WithPageNav>
      )}
    </>
  );
}
