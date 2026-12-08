import { HomeCard, hasHomeCard } from "@/components/site/HomeCard";
import { Lines } from "@/components/site/Lines";
import type { HomePart, PartSite } from "@/lib/dashboard/home-parts";
import { paragraphs } from "@/lib/format";
import { fill, wordsOfPart, type Words } from "@/lib/page-text";

/**
 * A small drawing of one part of Home, from its real words and photo, in the part's website
 * colours: headings large, sentences small, buttons as buttons. `full` shows everything (the
 * editor); otherwise it is cut to a fixed height (the parts list).
 */
export function PartPreview({
  part,
  site,
  words,
  photo,
  full = false,
}: {
  part: HomePart;
  site: PartSite;
  words: Words;
  photo?: string | null;
  full?: boolean;
}) {
  const ink = part.dark ? "text-white" : "text-navy";
  const soft = part.dark ? "text-white/80" : "text-ink";

  if (part.id === "intro") {
    const intro = paragraphs(site.aboutText)[0] ?? "";
    const card = { title: site.featureTitle, text: site.featureText, button: site.featureButton, link: site.featureLink };
    return (
      <div className={`flex items-stretch overflow-hidden bg-[#023e7d] text-white [background-image:url(/patterns/cubes.svg)] [background-size:24.25px_42px] ${full ? "flex-wrap" : "max-h-[260px]"}`}>
        <div className="flex min-w-0 flex-[1_1_180px] items-center bg-[#0077b6]/90 p-5">
          <p className={`text-[0.78125rem] leading-[1.45] text-white/90 ${full ? "" : "line-clamp-[9]"}`}>{intro || "Introduction text"}</p>
        </div>
        {hasHomeCard(card) ? (
          full ? (
            <HomeCard preview card={card} photo={site.featureImage && <img src={site.featureImage} alt="" className="float-card block h-[222px] w-[157px] object-cover" />} />
          ) : (
            // Small version of the card for the parts list.
            <div className="flex w-[180px] flex-none flex-col bg-[rgba(2,62,125,.88)] p-3">
              {site.featureImage && <img src={site.featureImage} alt="" className="block h-[100px] w-[71px] object-cover" />}
              {card.title && <p className="mt-2 line-clamp-2 text-[0.78125rem] font-bold leading-[1.25]">{card.title}</p>}
              {card.text && <p className="mt-1 line-clamp-3 text-[0.75rem] leading-[1.3] text-white/90">{card.text}</p>}
              {card.link && <span className="mt-2 inline-block self-start bg-accent px-2 py-0.5 text-[0.75rem] font-semibold">{card.button || "Read more"}</span>}
            </div>
          )
        ) : (
          <div className="flex flex-[0_0_200px] items-center justify-center p-5 text-center text-[0.8125rem] text-white/75">The card is hidden: add a title or text.</div>
        )}
      </div>
    );
  }

  const fields = part.siteFields.map((f) => ({ key: f.name, text: site[f.name] ?? "", heading: f.name === "tagline" }));
  // As on the site: a part's own heading comes before its text (e.g. "Our mission", then the mission).
  const defs = wordsOfPart(part.id);
  const headingFirst = defs[0]?.label === "Heading" && part.siteFields.length > 0;
  const renderWord = (d: (typeof defs)[number]) => {
    const text = fill(words[d.key] ?? d.original, { total: "N" });
    if (d.kind === "button")
      return (
        <span key={d.key} className={`mr-2 inline-block px-2.5 py-1 text-[0.75rem] font-semibold ${part.dark ? "bg-white/15 text-white" : "bg-accent/10 text-accent"}`}>
          {text}
        </span>
      );
    if (d.label.startsWith("Heading") || d.label.startsWith("Question"))
      return (
        <p key={d.key} className={`font-display text-[1.25rem] leading-[1.1] ${ink}`}>
          <Lines text={text} />
        </p>
      );
    return (
      <p key={d.key} className={`text-[0.78125rem] leading-[1.45] ${soft} ${full ? "" : "line-clamp-2"}`}>
        {text}
      </p>
    );
  };
  return (
    <div className={`relative flex gap-4 overflow-hidden p-5 ${part.bg} ${full ? "" : "max-h-[230px]"}`}>
      {photo && <img src={photo} alt="" className="h-[150px] w-[120px] flex-none object-cover shadow-md" />}
      <div className="min-w-0 flex-1 space-y-2">
        {headingFirst && renderWord(defs[0])}
        {fields.map((f) =>
          f.text ? (
            <p key={f.key} className={f.heading ? `font-display text-[1.375rem] leading-[1.1] ${ink}` : `text-[0.78125rem] leading-[1.45] ${soft} ${full ? "" : "line-clamp-3"}`}>
              {f.key === "facebookUrl" ? `Facebook: ${f.text}` : f.text}
            </p>
          ) : null,
        )}
        {(headingFirst ? defs.slice(1) : defs).map(renderWord)}
      </div>
      {!full && <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 ${part.dark ? "bg-gradient-to-t from-black/30" : "bg-gradient-to-t from-white"} to-transparent`} />}
    </div>
  );
}
