import { Img } from "@/components/site/Img";
import { shortName } from "@/components/site/partners/PartnerParts";
import Link from "next/link";
import { HeroSlider, type HeroSlide } from "@/components/site/HeroSlider";
import { ArrowRight, Chevron, Facebook } from "@/components/site/icons";
import { HomeCard, hasHomeCard } from "@/components/site/HomeCard";
import { CountUp } from "@/components/site/Motion";
import { ProjectsShowcase } from "@/components/site/ProjectsShowcase";
import { ServicesSection } from "@/components/site/ServicesSection";
import { servicesFrom, type ServiceRow } from "@/lib/services";
import { TeamCarousel } from "@/components/site/TeamCarousel";
import { PartnerBadge } from "@/components/site/PartnerBadge";
import { PartnerMarquee } from "@/components/site/PartnerMarquee";
import { TestimonialsCarousel } from "@/components/site/TestimonialsCarousel";
import { Lines } from "@/components/site/Lines";
import { formatDate, paragraphs } from "@/lib/format";
import { fill, pickWords } from "@/lib/page-text";
import { imageOr } from "@/lib/illustrations";
import { reveal } from "@/lib/reveal";
import { FALLBACK_SITE, getPublicOr, getSiteImages, getWords } from "@/lib/server-api";
import { pictureOf, picturesOf } from "@/lib/site-images";
import type { NewsSummary, Partner, ProjectSummary, SiteInfo, TeamMember, Testimonial } from "@/lib/types";

interface HomeData {
  site: SiteInfo;
  news: NewsSummary[];
  projects: ProjectSummary[];
  partners: Partner[];
}

/** "Leadership in an Age of Acceleration" -> light "Leadership in an Age of", bold "Acceleration". */
function splitHeading(text: string): { light: string; bold: string } {
  const words = text.trim().split(/\s+/);
  if (words.length <= 2) return { light: "", bold: text };
  const n = words.length >= 5 ? 2 : 1;
  return { light: words.slice(0, -n).join(" "), bold: words.slice(-n).join(" ") };
}

export default async function HomePage() {
  const [data, team, allProjects, serviceRows, testimonials, pics, words] = await Promise.all([
    getPublicOr<HomeData>("/home", { site: FALLBACK_SITE, news: [], projects: [], partners: [] }),
    getPublicOr<TeamMember[]>("/team", []),
    getPublicOr<ProjectSummary[]>("/projects", []),
    getPublicOr<ServiceRow[]>("/services", []),
    getPublicOr<Testimonial[]>("/testimonials", []),
    getSiteImages(),
    getWords(),
  ]);
  const services = servicesFrom(serviceRows);
  // The parts that run in the browser get Home's words only.
  const homeWords = pickWords(words, "home.");
  const { site, news, projects, partners } = data;
  const lead = news[0];
  const completed = allProjects.filter((p) => p.status === "completed").length;
  const ongoing = allProjects.filter((p) => p.status === "ongoing").length;
  // Show completed projects once there are some; until then, what is running now.
  const stat =
    completed > 0
      ? {
          value: completed,
          label: words["home.vision.doneLabel"],
          title: words["home.vision.doneTitle"],
          text: fill(words["home.vision.doneText"], { total: allProjects.length }),
        }
      : { value: ongoing, label: words["home.vision.ongoingLabel"], title: words["home.vision.ongoingTitle"], text: words["home.vision.ongoingText"] };
  // Partners for the badges and the logo strips; those with a logo first.
  const marks = [...partners].sort((a, b) => Number(!a.logo) - Number(!b.logo)).map((p) => ({ id: p.id, name: p.name, logo: p.logo }));

  // Hero slides: one per page, each introducing it with a button to read or view more. A slide's
  // photo is the first picture of that page's header slider not already used by an earlier slide.
  const covers = [...news.map((n) => n.coverImage), ...allProjects.map((p) => p.coverImage)].filter((c): c is string => !!c);
  const pages: { id: string; href: string; photos: string[] }[] = [
    { id: "about", href: "/about", photos: picturesOf(pics, "about.header") },
    { id: "projects", href: "/projects", photos: picturesOf(pics, "projects.header") },
    { id: "news", href: "/news", photos: [...picturesOf(pics, "news.header"), ...covers] },
    { id: "partners", href: "/partners", photos: picturesOf(pics, "partners.header") },
    { id: "team", href: "/team", photos: picturesOf(pics, "team.header") },
    { id: "gallery", href: "/gallery", photos: [...picturesOf(pics, "gallery.header"), ...covers] },
    { id: "contact", href: "/contact", photos: picturesOf(pics, "contact.header") },
  ];
  const used = new Set<string>();
  const slides: HeroSlide[] = pages.map((pg) => {
    const image = pg.photos.find((src) => !used.has(src)) ?? pg.photos[0] ?? imageOr(null);
    used.add(image);
    return {
      eyebrow: words[`home.slider.${pg.id}.label`],
      ...splitHeading(words[`home.slider.${pg.id}.heading`]),
      text: words[`home.slider.${pg.id}.text`],
      caption: "",
      image,
      imageAlt: "",
      href: pg.href,
      button: words[`home.slider.${pg.id}.button`],
    };
  });

  const intro = paragraphs(site.aboutText)[0] || site.heroText;
  // The card beside the introduction (Dashboard → Home page card).
  const card = { title: site.featureTitle, text: site.featureText, button: site.featureButton, link: site.featureLink };
  const showCard = hasHomeCard(card);

  return (
    <>
      <HeroSlider slides={slides} programName={site.programName} />

      {/* Red cube band: introduction with the big letter, plus the home page card */}
      {(intro || showCard) && (
        <section
          id="about"
          className="relative overflow-hidden bg-[#023e7d] text-white [background-image:url(/patterns/cubes.svg)] [background-size:24.25px_42px]"
        >
          <div className="relative flex flex-wrap items-stretch">
            <div className="flex min-h-[425px] flex-[0_1_940px] items-center bg-[linear-gradient(90deg,#0077b6_0%,#0077b6_30%,rgba(0,119,182,.92)_48%,rgba(0,119,182,.82)_70%,rgba(0,119,182,.7)_100%)] py-10 pl-[clamp(100px,17.3vw,249px)] pr-[clamp(20px,4.2vw,60px)]">
              {intro && (
                <div className="relative" {...reveal(0, "left")}>
                  <span className="bigletter" aria-hidden="true">
                    {intro.charAt(0)}
                  </span>
                  <p className="relative text-[1rem] leading-[1.40625rem]">{intro}</p>
                </div>
              )}
            </div>
            {showCard && (
              <HomeCard
                card={card}
                photo={site.featureImage && <Img src={site.featureImage} alt="" sizes="320px" className="float-card block h-[222px] w-[157px] object-cover" />}
                {...reveal(1, "right")}
              />
            )}
            <div aria-hidden="true" className="flex-1" />
          </div>
        </section>
      )}

      {/* Mission strip */}
      {site.mission && (
        <section id="mission" className="bg-[#0b4f6c] text-white">
          <div className="mx-auto flex max-w-[1148px] flex-wrap items-center gap-x-10 gap-y-3 px-6 py-3" {...reveal(0)}>
            <h2 className="font-display whitespace-nowrap text-[2.125rem] font-semibold">{words["home.mission.heading"]}</h2>
            <p className="flex-[1_1_420px] text-[1.0625rem] font-bold leading-[1.35]">{site.mission}</p>
            <Link href="/about" className="btn-outline inline-flex min-h-11 items-center bg-navy px-[30px] text-[0.875rem] font-semibold">
              {words["home.mission.button"]}
            </Link>
          </div>
        </section>
      )}

      {/* Our services: the program's intervention domains, each linking to its full explanation on About */}
      <ServicesSection services={services} photo={pictureOf(pics, "home.services")} words={homeWords} />

      {/* Our work: the projects as a large index with a photo preview (see ProjectsShowcase) */}
      {projects.length > 0 && (
        <section id="work" className="bg-mist">
          <div className="mx-auto max-w-[1172px] px-4 py-20 sm:py-28" {...reveal(0)}>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <div className="max-w-[620px]">
                <h2 className="font-display text-[2.125rem] font-normal leading-[1.1] text-navy sm:text-[2.5rem]">{words["home.work.heading"]}</h2>
                <p className="mt-3 text-[0.96875rem] leading-[1.6] text-ink">{words["home.work.text"]}</p>
              </div>
              <Link href="/projects" className="text-[0.875rem] font-semibold text-accent underline decoration-accent/40 underline-offset-[6px] hover:decoration-accent">
                {words["home.work.link"]}
              </Link>
            </div>
            <ProjectsShowcase projects={projects} words={homeWords} />
          </div>
        </section>
      )}

      {team.length > 0 && <TeamCarousel team={team} words={homeWords} />}

      {/* Vision + blue quarter circle with the number of completed projects */}
      {(site.vision || stat.value > 0) && (
        <section id="vision" className="overflow-hidden bg-white">
          <div className="mx-auto flex max-w-[1172px] flex-wrap items-stretch px-4">
            <div className="flex-[1_1_420px] pb-10 pr-8 pt-[50px]" {...reveal(0, "left")}>
              <h2 className="font-display text-[2.125rem] font-normal leading-[1.05] text-navy">
                <Lines text={words["home.vision.heading"]} />
              </h2>
              {site.vision && <p className="font-text mt-[38px] max-w-[456px] text-[0.90625rem] leading-[1.3125rem] text-[#0d3a75]">{site.vision}</p>}
              <Link href="/about" className="mt-3.5 inline-flex min-h-11 items-center gap-4 text-[0.8125rem] font-bold text-band">
                <Chevron /> {words["home.vision.link"]}
              </Link>
            </div>
            <div {...reveal(1, "right")} className="flex min-h-[424px] flex-[0_1_684px] items-center justify-end gap-[22px] rounded-tl-[414px_424px] bg-band-2 py-10 pl-[150px] pr-[72px] text-white max-sm:flex-col max-sm:justify-center max-sm:rounded-tl-[160px_200px] max-sm:px-6 max-sm:pt-24 max-sm:text-center">
              <div className="max-w-[230px] text-right max-sm:text-center">
                <p className="text-[0.9375rem] font-bold">{stat.title}</p>
                <p className="font-text mt-1.5 text-[0.9375rem] leading-[1.15]">{stat.text}</p>
              </div>
              <div className="flex h-48 w-48 flex-none flex-col items-center justify-center rounded-full bg-deep text-center">
                <span className="font-text text-[4rem] leading-none">
                  <CountUp value={stat.value} />
                </span>
                <span className="font-text mt-1.5 max-w-[140px] text-[0.84375rem] leading-[1.3]">{stat.label}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Partners: modelled on ALU's "Begin your bachelor's degree journey" section,
          in water colours: blurred ocean-to-navy backdrop, tall photo standing on the
          bottom edge, white text, a rounded white card, a notice strip and a link. */}
      {partners.length > 0 && (
        <section
          id="partners"
          className="relative overflow-hidden text-white [background:radial-gradient(ellipse_55%_45%_at_72%_8%,rgba(72,202,228,.35)_0%,transparent_70%),radial-gradient(ellipse_35%_40%_at_96%_72%,rgba(255,255,255,.14)_0%,transparent_70%),radial-gradient(ellipse_40%_50%_at_8%_40%,rgba(0,119,182,.35)_0%,transparent_70%),linear-gradient(180deg,#0369a1_0%,#035a93_30%,#023e7d_68%,#012a4a_100%)]"
        >
          <div className="relative mx-auto flex max-w-[1172px] flex-wrap items-stretch px-4 lg:min-h-[685px]">
            {/* Clean framed photo of PH staff with partner representatives, with a logo badge */}
            <div className="relative flex flex-[0_0_450px] items-end pb-[78px] max-lg:order-2 max-lg:flex-[1_1_100%] max-lg:justify-center max-lg:pb-24" {...reveal(0, "left")}>
              <figure className="float-card relative w-full max-w-[410px]">
                <Img
                  src={pictureOf(pics, "home.partners")}
                  alt="Visitors and staff welcomed by pupils at a school"
                  className="block aspect-[4/5] w-full rounded-[16px] border-[8px] border-white object-cover shadow-[0_36px_70px_-24px_rgba(0,20,60,.7)]"
                />
                <figcaption className="mt-6">
                  <PartnerBadge partners={marks} words={{ title: words["home.partners.badge"], link: words["home.partners.badgeLink"] }} />
                </figcaption>
              </figure>
            </div>

            <div className="min-w-0 max-w-[690px] flex-[1_1_420px] pb-6 pl-[18px] pt-[165px] max-lg:max-w-none max-lg:pl-0 max-lg:pt-16" {...reveal(1)}>
              <h2 className="font-display text-[2.25rem] font-medium leading-[1]">
                <Lines text={words["home.partners.heading"]} />
              </h2>
              <p className="mt-2 text-[0.9375rem] font-semibold leading-[1.25rem]">{words["home.partners.text1"]}</p>
              <p className="mt-[22px] text-[0.9375rem] font-bold leading-[1.25rem]">{words["home.partners.text2"]}</p>

              {/* Who we work with: names and a link (the logos are in the strip further down) */}
              <div className="mt-[38px] w-full max-w-[674px] border-t border-white/25 pt-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[1.25rem] font-medium leading-[1.15]">{words["home.partners.listTitle"]}</p>
                    <p className="mt-0.5 text-[0.84375rem] text-white/80">
                      {partners.length} {partners.length === 1 ? words["home.partners.one"] : words["home.partners.many"]}: {listNames(partners.map((p) => shortName(p.name)))}
                    </p>
                  </div>
                  <Link href="/partners" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-[0.8125rem] font-bold text-navy transition-colors hover:bg-sky">
                    {words["home.partners.seeEach"]} <Chevron size={9} />
                  </Link>
                </div>
              </div>

              {/* Notice strip, like ALU's "IMPORTANT" box */}
              <p className="mt-[30px] flex w-full max-w-[650px] items-center gap-2.5 rounded-[10px] bg-white px-2.5 py-[7px] text-[0.75rem] leading-[1.1] text-navy">
                <span aria-hidden="true" className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-navy text-[0.8125rem] font-extrabold text-white">
                  i
                </span>
                <span>
                  <strong className="font-bold">{words["home.partners.noticeLabel"]}</strong> {words["home.partners.notice"]}
                </span>
              </p>

              <Link href="/contact" className="mt-[30px] inline-flex min-h-11 items-center gap-4 text-[0.875rem] font-bold">
                <Chevron /> {words["home.partners.button"]}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest news, laid out like a newsletter page: one lead story with a large photo
          (a mist-blue block set behind it), and the next three as quiet entries beside it. */}
      {news.length > 0 && (
        <section id="news" className="bg-white">
          <div className="mx-auto max-w-[1132px] px-4 py-20 sm:py-28" {...reveal(0)}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <h2 className="font-display text-[2.125rem] font-normal leading-[1.1] text-navy sm:text-[2.5rem]">{words["home.news.heading"]}</h2>
              <Link href="/news" className="text-[0.875rem] font-semibold text-accent underline decoration-accent/40 underline-offset-[6px] hover:decoration-accent">
                {words["home.news.all"]}
              </Link>
            </div>

            <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <article>
                <Link href={`/news/${news[0].slug}`} className="group block">
                  <span className="relative block">
                    <span aria-hidden="true" className="absolute -bottom-4 -right-4 left-10 top-10 bg-[#cfe5f0] sm:-bottom-6 sm:-right-6" />
                    <Img src={imageOr(news[0].coverImage)} alt="" className="float-card relative block aspect-[4/3] w-full object-cover" />
                  </span>
                  <span className="mt-10 block text-[0.8125rem] text-muted">{formatDate(news[0].publishedAt)}</span>
                  <span className="font-display mt-2 block max-w-[30ch] text-[1.6875rem] font-medium leading-[1.18] text-navy transition-colors group-hover:text-accent sm:text-[1.9375rem]">
                    {news[0].title}
                  </span>
                  {news[0].excerpt && <span className="mt-4 block max-w-[62ch] text-[0.9375rem] leading-[1.6] text-ink">{news[0].excerpt}</span>}
                  <span className="mt-5 inline-flex items-center gap-2.5 text-[0.875rem] font-semibold text-accent">
                    {words["home.news.read"]} <Chevron size={10} />
                  </span>
                </Link>
              </article>

              {news.length > 1 && (
                <div>
                  <h3 className="text-[0.875rem] font-semibold text-navy">{words["home.news.more"]}</h3>
                  <ul className="mt-6 space-y-9">
                    {news.slice(1, 4).map((n) => (
                      <li key={n.id}>
                        <Link href={`/news/${n.slug}`} className="group grid grid-cols-[112px_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[150px_minmax(0,1fr)]">
                          <Img src={imageOr(n.coverImage)} alt="" sizes="(max-width: 640px) 120px, 300px" className="float-card block aspect-[4/3] w-full object-cover" />
                          <span>
                            <span className="font-display block text-[1.125rem] font-medium leading-[1.25] text-navy transition-colors group-hover:text-accent">{n.title}</span>
                            {n.excerpt && <span className="mt-2 text-[0.84375rem] leading-[1.55] text-grey line-clamp-2 max-sm:hidden">{n.excerpt}</span>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Partners' logos gliding past, between the news and "Our stories" */}
      {partners.length > 0 && (
        <section id="partner-strip" aria-labelledby="partner-strip-heading" className="relative overflow-hidden bg-mist py-16 sm:py-20">
          <span aria-hidden="true" className="team-ripple absolute -right-24 -top-28 h-80 w-80 rounded-full border border-accent/15" />
          <span aria-hidden="true" className="team-ripple team-ripple-2 absolute -right-40 -top-44 h-[28rem] w-[28rem] rounded-full border border-accent/10" />
          <div className="relative mx-auto flex max-w-[1132px] flex-wrap items-end justify-between gap-6 px-4" {...reveal(0)}>
            <div>
              <p className="text-[0.8125rem] font-semibold text-accent">{words["home.strip.eyebrow"]}</p>
              <h2 id="partner-strip-heading" className="font-display mt-1 text-[2rem] font-normal leading-[1.1] text-navy sm:text-[2.375rem]">
                {words["home.strip.heading"]}
              </h2>
              <p className="mt-3 max-w-[58ch] text-[0.9375rem] leading-[1.6] text-muted">
                {words["home.strip.text"]}
              </p>
            </div>
            <Link href="/partners" className="btn-primary inline-flex min-h-12 items-center gap-3 px-7 text-[0.875rem] font-semibold">
              {words["home.strip.button"]} <Chevron size={10} />
            </Link>
          </div>
          <div className="relative mt-10" {...reveal(1)}>
            <PartnerMarquee partners={marks} />
          </div>
        </section>
      )}

      {/* Stories + questions. With no published story, the card shows the section photo and opens /news. */}
      <section id="stories" className="flex flex-wrap">
        <div className="relative flex min-h-[393px] flex-[0_1_60%] flex-wrap items-start justify-between gap-6 overflow-hidden bg-deep px-[70px] pb-12 pt-[70px] max-lg:flex-[1_1_100%] max-lg:items-end max-md:px-6">
          {/* Full photo behind the section (like ALU), tinted deep water-blue so the white text reads */}
          <Img src={pictureOf(pics, "home.stories")} alt="" aria-hidden="true" className="water-drift pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(1,42,74,.78)_0%,rgba(2,62,125,.55)_45%,rgba(3,105,161,.35)_100%)]" />
          <div className="relative mb-[30px] self-end" {...reveal(0, "left")}>
            <h2 className="font-display text-[2.75rem] font-normal leading-[1] text-white [text-shadow:0_2px_18px_rgba(0,20,50,.45)]">
              {words["home.stories.heading"]}
            </h2>
            <Link href="/news" className="mt-2.5 inline-flex min-h-8 items-center gap-3 text-[0.8125rem] font-semibold text-white">
              <Chevron className="text-sky" /> {words["home.stories.all"]}
            </Link>
            {site.facebookUrl && (
              <a href={site.facebookUrl} target="_blank" rel="noopener noreferrer" className="mt-1.5 flex min-h-8 items-center gap-5 text-[0.75rem] font-medium text-white">
                <Facebook /> {words["home.stories.facebook"]}
              </a>
            )}
          </div>
          <Link
            href={lead ? `/news/${lead.slug}` : "/news"}
            aria-label={lead ? `Read: ${lead.title}` : "Read our stories"}
            {...reveal(1, "zoom")}
            className="zoom-host float-card relative flex h-64 w-[342px] max-w-full items-center justify-center border-8 border-white bg-white shadow-[0_30px_50px_rgba(0,0,0,.28)]"
          >
            <span className="zoom absolute inset-0">
              <Img src={imageOr(lead?.coverImage || pictureOf(pics, "home.stories"))} alt="" sizes="342px" className="block h-full w-full object-cover" />
            </span>
            <span className="relative flex h-[84px] w-[84px] items-center justify-center rounded-full border-[3px] border-white bg-navy/55 shadow-[0_6px_18px_rgba(0,0,0,.3)]">
              <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
                <path d="M6 3v20l17-10z" fill="#ffffff" />
              </svg>
            </span>
          </Link>
        </div>
        <div className="relative flex min-h-[393px] flex-[1_1_380px] flex-col justify-center overflow-hidden bg-navy px-6 py-[60px] text-white sm:pl-20 sm:pr-[60px]">
          <div className="relative flex items-center gap-2.5" {...reveal(0, "right")}>
            <span aria-hidden="true" className="text-[3.875rem] font-extrabold leading-none">
              ?
            </span>
            <h2 className="font-display text-[2.125rem] font-medium leading-[.95]">{words["home.stories.question"]}</h2>
          </div>
          <Link href="/contact" className="btn-primary relative mt-[30px] flex min-h-[55px] items-center gap-7 px-3.5 text-[0.875rem] font-semibold shadow-[0_4px_10px_rgba(0,0,0,.3)]">
            <ArrowRight /> {words["home.stories.button"]}
          </Link>
        </div>
      </section>

      {/* What people say: last section before the footer, so visitors end on how others have seen us */}
      <TestimonialsCarousel items={testimonials} words={homeWords} />
    </>
  );
}

/** "A, B and C" */
function listNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
