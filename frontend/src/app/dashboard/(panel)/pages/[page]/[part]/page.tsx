import { notFound } from "next/navigation";
import { PagePartEditor } from "@/components/dashboard/PagePartEditor";
import { pagePart } from "@/lib/dashboard/site-pages";

/** Dashboard → Pages → a page → one part: its pictures, details and words. (Home has its own route.) */
export default async function PagePartRoute({ params }: { params: Promise<{ page: string; part: string }> }) {
  const { page, part } = await params;
  if (page === "home" || !pagePart(page, part)) notFound();
  return <PagePartEditor pageId={page} partId={part} />;
}
