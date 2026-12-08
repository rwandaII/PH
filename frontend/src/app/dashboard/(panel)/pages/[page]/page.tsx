import { notFound } from "next/navigation";
import { PageParts } from "@/components/dashboard/PageParts";
import { sitePage } from "@/lib/dashboard/site-pages";

/** Dashboard → Pages → a page: its parts in website order. (Home has its own route.) */
export default async function PageRoute({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (page === "home" || !sitePage(page)) notFound();
  return <PageParts pageId={page} />;
}
