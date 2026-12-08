"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PlaceCard } from "./PlaceCard";
import { PagePartPreview } from "./PagePartPreview";
import { TextBox } from "./PartEditor";
import { btnPrimary, hintClass, labelClass, Loading, Notice, PageHead } from "./ui";
import { WordField } from "./WordField";
import { Chevron } from "@/components/site/icons";
import { api, ApiError } from "@/lib/dashboard/api";
import { pagePart, partHref, sitePage } from "@/lib/dashboard/site-pages";
import { placeholdersOf, wordsFrom, wordsOfPart } from "@/lib/page-text";
import { PLACES, type SiteImageRow } from "@/lib/site-images";
import type { SiteInfo } from "@/lib/types";

interface Base {
  site: SiteInfo;
  saved: Record<string, string>;
  pictures: SiteImageRow[];
}

async function fetchBase(): Promise<Base> {
  const [site, saved, pictures] = await Promise.all([
    api<SiteInfo>("/admin/site"),
    api<Record<string, string>>("/admin/page-text"),
    api<SiteImageRow[]>("/admin/site-images"),
  ]);
  return { site, saved, pictures };
}

/**
 * The editor of one part of a page (all pages but Home, which has its own drawn previews): its
 * pictures (saved straight away), the site details and words it shows, top to bottom, and the
 * lists it shows. One Save for the details and words. A preview beside the form follows the typing.
 */
export function PagePartEditor({ pageId, partId }: { pageId: string; partId: string }) {
  const page = sitePage(pageId)!;
  const part = pagePart(pageId, partId)!;
  const defs = useMemo(() => wordsOfPart(part.id, page.id), [part.id, page.id]);
  const place = part.place ? PLACES.find((p) => p.key === part.place) : undefined;
  const [base, setBase] = useState<Base | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [wordValues, setWordValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function apply(b: Base) {
    setBase(b);
    setFieldValues(Object.fromEntries(part.fields.map((f) => [f.name, String(b.site[f.name] ?? "")])));
    const shown = wordsFrom(b.saved);
    setWordValues(Object.fromEntries(defs.map((d) => [d.key, shown[d.key]])));
  }

  function load() {
    fetchBase()
      .then(apply)
      .catch((e: ApiError) => setError(e.message));
  }

  useEffect(load, [page.id, part.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function changed() {
    setSaved(false);
  }

  async function reloadPictures() {
    if (!base) return;
    try {
      setBase({ ...base, pictures: await api<SiteImageRow[]>("/admin/site-images") });
    } catch (e) {
      setError((e as ApiError).message);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    const local: Record<string, string> = {};
    for (const d of defs) {
      const value = wordValues[d.key]?.trim() ?? "";
      if (!value) continue;
      const missing = placeholdersOf(d.original).filter((p) => !value.includes(`{${p}}`));
      if (missing.length) local[d.key] = `Keep {${missing[0]}} in the words: the site puts a number there.`;
    }
    setFieldErrors(local);
    if (Object.keys(local).length) {
      setError("Please fix the fields marked below.");
      return;
    }
    setSaving(true);
    try {
      if (part.fields.length) await api("/admin/site", { method: "PUT", body: fieldValues });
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

  const hasForm = part.fields.length > 0 || defs.length > 0;

  return (
    <>
      <PageHead
        light={`${part.number}.`}
        bold={part.name}
        back={{ href: `/dashboard/pages/${page.id}`, label: `${page.name} page` }}
        intro={part.about}
        action={
          <a href={partHref(page, part)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 text-[0.8125rem] font-semibold text-accent">
            See it on the website <Chevron size={9} />
          </a>
        }
      />
      {!base ? (
        error ? <div className="mt-6"><Notice kind="error">{error}</Notice></div> : <Loading />
      ) : (
        <div className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
          <div className="space-y-6">
            {saved && <Notice kind="success">Saved. The website shows the change now (open the page again to see it).</Notice>}
            {error && <Notice kind="error">{error}</Notice>}

            {place && (
              <section aria-labelledby="pictures-heading" className="bg-white p-6 sm:p-8">
                <h2 id="pictures-heading" className="font-display text-[1.25rem] text-navy">
                  {place.kind === "slider" ? "Pictures in this part" : "Picture in this part"}
                </h2>
                <p className={hintClass}>Pictures are saved as soon as you add, move or remove them.</p>
                <div className="mt-4">
                  <PlaceCard place={place} rows={base.pictures.filter((r) => r.place === place.key && r.image)} onChange={reloadPictures} onError={setError} />
                </div>
              </section>
            )}

            {hasForm && (
              <form onSubmit={submit} noValidate className="space-y-6">
                <fieldset className="grid gap-y-5 bg-white p-6 sm:p-8">
                  <legend className="font-display float-left mb-1 w-full border-b-2 border-accent pb-3 text-[1.375rem] font-medium text-navy">
                    Words in this part, from top to bottom
                  </legend>
                  {part.fields.map((f) => (
                    <TextBox
                      key={f.name}
                      id={f.name}
                      label={f.label}
                      rows={f.rows}
                      hint={f.hint}
                      value={fieldValues[f.name] ?? ""}
                      error={fieldErrors[f.name]}
                      onChange={(v) => {
                        setFieldValues((s) => ({ ...s, [f.name]: v }));
                        changed();
                      }}
                    />
                  ))}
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
                <div className="sticky bottom-0 border-t border-line bg-[#eef5f8]/95 py-4">
                  <button type="submit" disabled={saving} className={btnPrimary}>
                    <Chevron />
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            )}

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
          </div>

          <aside aria-label="Preview" className="xl:sticky xl:top-6">
            <p className={labelClass}>Preview</p>
            <div className="mt-2">
              <PagePartPreview
                defs={defs}
                words={wordsFrom(wordValues)}
                fields={part.fields.map((f) => ({ label: f.label, value: fieldValues[f.name] ?? "" }))}
                pictures={place ? base.pictures.filter((r) => r.place === place.key && r.image).map((r) => r.image!) : []}
              />
            </div>
            <p className={hintClass}>A summary of this part. To see it exactly, save and open it on the website.</p>
          </aside>
        </div>
      )}
    </>
  );
}
