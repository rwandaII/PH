"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ImageField } from "./ImageField";
import { PartPreview } from "./PartPreview";
import { btnPrimary, hintClass, labelClass, Loading, Notice, PageHead } from "./ui";
import { WordField } from "./WordField";
import { Chevron } from "@/components/site/icons";
import { api, ApiError } from "@/lib/dashboard/api";
import { homePart, partPhoto, type PartSite } from "@/lib/dashboard/home-parts";
import { paragraphs } from "@/lib/format";
import { placeholdersOf, wordsFrom, wordsOfPart, type HomePartId } from "@/lib/page-text";
import { picturesOf, type SiteImageRow } from "@/lib/site-images";
import type { NewsSummary, ProjectSummary, SiteInfo, TeamMember } from "@/lib/types";

/** Pages the card button can open (staff can also type another page or a full address). */
const PAGES = [
  ["/about", "About"],
  ["/partners", "Partners"],
  ["/projects", "Projects"],
  ["/news", "News"],
  ["/team", "Our team"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
];

/** The intro part's own fields (the blue card and the first paragraph of the About text). */
const CARD_FIELDS = [
  { name: "featureTitle", label: "Card title", hint: "The bold heading on the card." },
  { name: "featureText", label: "Card text", rows: 4, hint: "A sentence or two under the title. Leave both the title and the text empty to hide the card." },
  { name: "featureButton", label: "Card button words", hint: "e.g. Read more" },
  {
    name: "featureLink",
    label: "Card button opens",
    list: "card-pages",
    hint: "A page of this site (choose one from the list, e.g. /partners) or a full address starting with https://. Leave it empty to hide the button.",
  },
] as const;

interface Base {
  site: SiteInfo;
  saved: Record<string, string>;
  pictures: SiteImageRow[];
  projects: ProjectSummary[];
  news: NewsSummary[];
  team: TeamMember[];
}

type ImageChange = { file: File | null; remove: boolean };

/** Everything the editor shows: the site info, saved words, pictures, and the projects and stories Home shows. */
async function fetchBase(): Promise<Base> {
  const [site, saved, pictures, home, team] = await Promise.all([
    api<SiteInfo>("/admin/site"),
    api<Record<string, string>>("/admin/page-text"),
    api<SiteImageRow[]>("/admin/site-images"),
    api<{ projects: ProjectSummary[]; news: NewsSummary[] }>("/public/home"),
    api<TeamMember[]>("/public/team"),
  ]);
  return { site, saved, pictures, projects: home.projects, news: home.news, team };
}

/** "First\n\nSecond" with a new first paragraph → "New\n\nSecond". */
function withFirstParagraph(text: string, first: string): string {
  const rest = paragraphs(text).slice(1);
  return [first.trim(), ...rest].join("\n\n");
}

/**
 * The editor of one part of Home: fields top to bottom in the part's order (picture, site text,
 * words), the lists it shows, and a live preview drawn like the website. One Save for the part.
 */
export function PartEditor({ partId }: { partId: HomePartId }) {
  const part = homePart(partId)!;
  const defs = useMemo(() => wordsOfPart(part.id), [part.id]);
  const [base, setBase] = useState<Base | null>(null);
  const [siteValues, setSiteValues] = useState<Record<string, string>>({});
  const [wordValues, setWordValues] = useState<Record<string, string>>({});
  const [image, setImage] = useState<ImageChange>({ file: null, remove: false });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isIntro = part.id === "intro";
  const currentPicture = (b: Base) => (isIntro ? b.site.featureImage : part.picture ? (picturesOf(b.pictures, part.picture.place)[0] ?? null) : null);

  function apply(b: Base) {
    const { site, saved } = b;
    setBase(b);
    const values: Record<string, string> = Object.fromEntries(part.siteFields.map((f) => [f.name, site[f.name] ?? ""]));
    if (isIntro) {
      values.intro = paragraphs(site.aboutText)[0] ?? "";
      for (const f of CARD_FIELDS) values[f.name] = site[f.name] ?? "";
    }
    setSiteValues(values);
    // Each box starts with the words the site shows now.
    const shown = wordsFrom(saved);
    setWordValues(Object.fromEntries(defs.map((d) => [d.key, shown[d.key]])));
    setImage({ file: null, remove: false });
    setImagePreview(currentPicture(b));
  }

  useEffect(() => {
    fetchBase()
      .then(apply)
      .catch((e: ApiError) => setError(e.message));
    // once per part
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part.id]);

  function changed() {
    setSaved(false);
  }

  function changeImage(next: ImageChange) {
    setImage(next);
    setImagePreview(next.file ? URL.createObjectURL(next.file) : null);
    changed();
  }

  /** Words that lost a placeholder their original has (the API refuses them too). */
  function placeholderErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    for (const d of defs) {
      const value = wordValues[d.key]?.trim() ?? "";
      if (!value) continue;
      const missing = placeholdersOf(d.original).filter((p) => !value.includes(`{${p}}`));
      if (missing.length) errors[d.key] = `Keep {${missing[0]}} in the words: the site puts the number there.`;
    }
    // An introduction that was there may not be emptied (the About text would lose its first paragraph).
    if (isIntro && base && paragraphs(base.site.aboutText).length > 0 && !siteValues.intro?.trim()) errors.intro = "Write the introduction.";
    return errors;
  }

  async function savePicture(b: Base) {
    if (!image.file && !image.remove) return;
    if (isIntro) {
      const form = new FormData();
      if (image.file) form.append("image", image.file);
      else form.append("removeImage", "true");
      await api("/admin/site/feature-image", { method: "PUT", body: form });
      return;
    }
    if (!part.picture) return;
    const old = b.pictures.filter((r) => r.place === part.picture!.place);
    if (image.file) {
      const form = new FormData();
      form.append("place", part.picture.place);
      form.append("sortOrder", "1");
      form.append("image", image.file);
      await api("/admin/site-images", { method: "POST", body: form });
    }
    // A single spot keeps only the newest picture.
    for (const r of old) await api(`/admin/site-images/${r.id}`, { method: "DELETE" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!base) return;
    setError("");
    setSaved(false);
    const local = placeholderErrors();
    setFieldErrors(local);
    if (Object.keys(local).length) {
      setError("Please fix the fields marked below.");
      return;
    }
    setSaving(true);
    try {
      await savePicture(base);
      const siteBody: Record<string, string> = Object.fromEntries(part.siteFields.map((f) => [f.name, siteValues[f.name] ?? ""]));
      if (isIntro) {
        for (const f of CARD_FIELDS) siteBody[f.name] = siteValues[f.name] ?? "";
        if (siteValues.intro?.trim()) siteBody.aboutText = withFirstParagraph(base.site.aboutText, siteValues.intro);
      }
      if (Object.keys(siteBody).length) await api("/admin/site", { method: "PUT", body: siteBody });
      if (defs.length) {
        // Empty or unchanged from the original: back to the original (no saved row).
        const words = Object.fromEntries(
          defs.map((d) => {
            const v = wordValues[d.key] ?? "";
            return [d.key, v.trim() === "" || v === d.original ? null : v];
          }),
        );
        await api("/admin/page-text", { method: "PUT", body: words });
      }
      apply(await fetchBase());
      setFieldErrors({});
      setSaved(true);
    } catch (err) {
      const apiErr = err as ApiError;
      setFieldErrors(apiErr.fields);
      setError(Object.keys(apiErr.fields).length ? "Please fix the fields marked below." : apiErr.message);
    } finally {
      setSaving(false);
    }
  }

  const previewSite: PartSite | null = base
    ? {
        ...base.site,
        ...siteValues,
        aboutText: isIntro ? withFirstParagraph(base.site.aboutText, siteValues.intro ?? "") : base.site.aboutText,
        featureImage: isIntro ? imagePreview : base.site.featureImage,
      }
    : null;
  const previewPhoto = base ? (part.picture ? imagePreview : partPhoto(part, base)) : null;

  return (
    <>
      <PageHead
        light={`${part.number}.`}
        bold={part.name}
        back={{ href: "/dashboard/pages/home", label: "Home page" }}
        intro={part.about}
        action={
          <a href={`/#${part.anchor}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 text-[0.8125rem] font-semibold text-accent">
            See it on the website <Chevron size={9} />
          </a>
        }
      />
      {!base || !previewSite ? (
        error ? <div className="mt-6"><Notice kind="error">{error}</Notice></div> : <Loading />
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
          <div className="space-y-6">
            {saved && <Notice kind="success">Saved. The website shows the change now (open the page again to see it).</Notice>}
            {error && <Notice kind="error">{error}</Notice>}

            <fieldset className="grid gap-y-5 bg-white p-6 sm:p-8">
              <legend className="font-display float-left mb-1 w-full border-b-2 border-accent pb-3 text-[1.375rem] font-medium text-navy">
                This part, from top to bottom
              </legend>

              {(isIntro || part.picture) && (
                <ImageField
                  key={currentPicture(base) ?? "none"}
                  name="part-picture"
                  label={isIntro ? "Card photo" : part.picture!.label}
                  hint={
                    isIntro
                      ? "A tall photo works best (it is shown about 157 × 222). JPG, PNG or WEBP, up to 5 MB. Remove it to show the card without a photo."
                      : `${part.picture!.hint} JPG, PNG or WEBP, up to 5 MB.`
                  }
                  current={currentPicture(base)}
                  onChange={changeImage}
                  error={fieldErrors.image}
                />
              )}

              {isIntro && (
                <TextBox
                  id="intro"
                  label="Introduction (left)"
                  rows={6}
                  hint="This is also the first paragraph of the About page. The big first letter is added by the site."
                  value={siteValues.intro ?? ""}
                  error={fieldErrors.intro ?? fieldErrors.aboutText}
                  onChange={(v) => {
                    setSiteValues((s) => ({ ...s, intro: v }));
                    changed();
                  }}
                />
              )}

              {[...part.siteFields, ...(isIntro ? CARD_FIELDS : [])].map((f) => (
                <TextBox
                  key={f.name}
                  id={f.name}
                  label={f.label}
                  rows={"rows" in f ? f.rows : undefined}
                  hint={f.hint}
                  list={"list" in f ? f.list : undefined}
                  value={siteValues[f.name] ?? ""}
                  error={fieldErrors[f.name]}
                  onChange={(v) => {
                    setSiteValues((s) => ({ ...s, [f.name]: v }));
                    changed();
                  }}
                />
              ))}
              {isIntro && (
                <datalist id="card-pages">
                  {PAGES.map(([href, name]) => (
                    <option key={href} value={href}>
                      {name}
                    </option>
                  ))}
                </datalist>
              )}

              {defs.map((d) => (
                <WordField
                  key={d.key}
                  def={d}
                  value={wordValues[d.key] ?? ""}
                  error={fieldErrors[d.key]}
                  onChange={(v) => {
                    setWordValues((w) => ({ ...w, [d.key]: v }));
                    changed();
                  }}
                />
              ))}
            </fieldset>

            {(part.lists.length > 0 || part.automatic) && (
              <section className="bg-white p-6 sm:p-8" aria-labelledby="lists-heading">
                <h2 id="lists-heading" className="font-display text-[1.25rem] text-navy">
                  Also shown in this part
                </h2>
                {part.automatic && <p className="mt-2 text-[0.875rem] leading-[1.5] text-muted">{part.automatic}</p>}
                <ul className="mt-4 space-y-3">
                  {part.lists.map((l) => (
                    <li key={l.label + l.about} className="flex flex-wrap items-center justify-between gap-3 border border-line p-4">
                      <span className="max-w-[48ch] text-[0.875rem] leading-[1.45] text-ink">{l.about}</span>
                      <Link href={l.href} className="inline-flex min-h-10 items-center gap-2 text-[0.84375rem] font-semibold text-accent">
                        Manage {l.label.toLowerCase()} <Chevron size={9} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="sticky bottom-0 border-t border-line bg-[#eef5f8]/95 py-4">
              <button type="submit" disabled={saving} className={btnPrimary}>
                <Chevron />
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>

          <aside aria-label="Preview" className="xl:sticky xl:top-6">
            <p className={labelClass}>Preview</p>
            <div className="mt-2">
              <PartPreview full part={part} site={previewSite} words={wordsFrom(wordValues)} photo={previewPhoto} />
            </div>
            <p className={hintClass}>A close drawing of this part. To see it exactly, save and open it on the website.</p>
          </aside>
        </form>
      )}
    </>
  );
}

export function TextBox({
  id,
  label,
  hint,
  value,
  error,
  rows,
  list,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  rows?: number;
  list?: string;
  onChange: (value: string) => void;
}) {
  const props = {
    id: `f-${id}`,
    value,
    "aria-invalid": !!error,
    "aria-describedby": [hint ? `f-${id}-hint` : "", error ? `f-${id}-error` : ""].filter(Boolean).join(" ") || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div>
      <label htmlFor={`f-${id}`} className={labelClass}>
        {label}
      </label>
      {rows ? <textarea rows={rows} {...props} className="field resize-y" /> : <input type="text" list={list} {...props} className="field" />}
      {hint && (
        <p id={`f-${id}-hint`} className={hintClass}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`f-${id}-error`} className="mt-1 text-[0.8125rem] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
