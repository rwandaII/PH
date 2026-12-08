/**
 * Asked for on 2026-11-25: "remove everything in the news section and pages, because we don't have
 * news". Deletes every news story (their comments go with them) and empties the Home page card,
 * which promoted one of those stories. The website hides its News links and sections while there
 * are no stories, and shows them again when staff publish one in the dashboard.
 *
 * A copy of what was removed is in backend/backups/2026-11-25-news-before-removal.sql (not on GitHub).
 * Photo files in uploads/ are kept. Run: npx tsx prisma/content/2026-11-25-remove-news.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const removed = await prisma.news.deleteMany({});
  const card = await prisma.siteInfo.updateMany({
    where: { featureLink: { startsWith: '/news/' } },
    data: { featureTitle: '', featureText: '', featureLink: '', featureButton: '' },
  });
  console.log(`Removed ${removed.count} news stories; Home card emptied: ${card.count > 0 ? 'yes' : 'no (it did not point to a story)'}`);
}

main().finally(() => prisma.$disconnect());
