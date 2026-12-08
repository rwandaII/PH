/**
 * Asked for on 2026-11-25:
 *  1. "Our work" reads: Water supply, Promotion of hygiene and sanitation, Protection of environment,
 *     Human capacity building (the four project titles, in that order).
 *  2. Everywhere the word "youth" appears, it becomes "human" (titles, web addresses, summaries, text,
 *     and the Home page card). Visit history (page_views) is left as it was.
 * Safe to re-run. Run: npx tsx prisma/content/2026-11-25-human-and-our-work.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const human = (text: string | null): string | null =>
  text === null ? null : text.replaceAll('YOUTH', 'HUMAN').replaceAll('Youth', 'Human').replaceAll('youth', 'human');

async function main() {
  // 1. Our work: titles and order
  const order: [string, string][] = [
    ['water-supply-systems', 'Water supply'],
    ['hygiene-and-sanitation-promotion-atpc', 'Promotion of hygiene and sanitation'],
    ['environmental-protection', 'Protection of environment'],
    ['human-capacity-building', 'Human capacity building'],
  ];
  for (const [i, [slug, title]] of order.entries()) {
    await prisma.project.update({ where: { slug }, data: { title, sortOrder: i + 1 } });
  }

  // 2. youth → human
  for (const n of await prisma.news.findMany()) {
    await prisma.news.update({
      where: { id: n.id },
      data: { title: human(n.title)!, slug: human(n.slug)!, excerpt: human(n.excerpt), content: human(n.content)! },
    });
  }
  for (const p of await prisma.project.findMany()) {
    await prisma.project.update({
      where: { id: p.id },
      data: { title: human(p.title)!, slug: human(p.slug)!, summary: human(p.summary), content: human(p.content)! },
    });
  }
  for (const s of await prisma.siteInfo.findMany()) {
    await prisma.siteInfo.update({
      where: { id: s.id },
      data: { featureTitle: human(s.featureTitle), featureText: human(s.featureText), featureLink: human(s.featureLink) },
    });
  }
  console.log('Our work titles set; "youth" changed to "human" everywhere');
}

main().finally(() => prisma.$disconnect());
