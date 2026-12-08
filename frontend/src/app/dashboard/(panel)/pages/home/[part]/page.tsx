import { notFound } from "next/navigation";
import { PartEditor } from "@/components/dashboard/PartEditor";
import { homePart } from "@/lib/dashboard/home-parts";

/** Dashboard → Pages → Home → one part: its pictures and words, with a live preview. */
export default async function HomePartPage({ params }: { params: Promise<{ part: string }> }) {
  const part = homePart((await params).part);
  if (!part) notFound();
  return <PartEditor partId={part.id} />;
}
